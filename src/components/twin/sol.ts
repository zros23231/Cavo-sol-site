// Sol Marina in 3D: the architect's own model, dressed in the materials of the two renders
// (stucco nanocement, timber terraces, bronze frames, clear glass, solar pergola, roof pools).
// The model file is made from the Rhino file by scripts/twin/ (see the README there); ambient light
// is baked into its vertex colours, so the page only draws the sun, one shadow and reflections.
// Imperative on purpose: React owns the list and buttons, this owns the canvas.

import type * as THREE from 'three'
import type { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

type Opts = {
  canvas: HTMLCanvasElement
  stage: HTMLElement
  src: string
  reduce: boolean
  onPick: (code: string) => void
  onHover: (code: string | null, x: number, y: number) => void
}

export type SolScene = Awaited<ReturnType<typeof createSol>>

// finished floor of each storey and the underside of the next slab, in metres, read from the model
const FLOORS: [number, number][] = [
  [3.2, 6.2],
  [6.7, 9.6],
  [10.1, 13.1],
  [13.6, 16.5],
]
type Mood = { bg: number; sun: number; sunI: number; env: number; glow: number; dir: [number, number, number] }
const DAY: Mood = { bg: 0xf1e6d6, sun: 0xfff3e4, sunI: 3.1, env: 0.86, glow: 0, dir: [-24, 31, 25] }
const DUSK: Mood = { bg: 0xe2b594, sun: 0xff9a5c, sunI: 1.25, env: 0.34, glow: 1, dir: [-34, 9, 20] }

export async function createSol(T: typeof THREE, Loader: typeof GLTFLoader, decoder: typeof MeshoptDecoder, o: Opts) {
  const { canvas: cv, stage, reduce } = o
  const narrow = () => stage.clientWidth < 700
  const phone = innerWidth < 800
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
  ren.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.75 : 2))
  ren.shadowMap.enabled = true
  ren.shadowMap.type = T.PCFShadowMap
  ren.shadowMap.autoUpdate = false
  ren.localClippingEnabled = true
  ren.toneMapping = T.NeutralToneMapping
  const scene = new T.Scene()
  const bg = new T.Color(DAY.bg)
  scene.background = bg
  const cam = new T.PerspectiveCamera(30, 1, 1, 400)

  /* shared switches, read by every material */
  const cut = new T.Plane(new T.Vector3(0, -1, 0), 99)
  const U = {
    uOpen: { value: 0 },
    uGlow: { value: 0 },
    uSelA: { value: new T.Vector3() },
    uSelB: { value: new T.Vector3() },
    uSel: { value: 0 },
    uHovA: { value: new T.Vector3() },
    uHovB: { value: new T.Vector3() },
    uHov: { value: 0 },
  }

  /* files */
  const texs = new T.TextureLoader()
  const loader = new Loader()
  loader.setMeshoptDecoder(decoder)
  const [gltf, stucco, deck] = await Promise.all([
    loader.loadAsync(`${o.src}/building.glb`),
    texs.loadAsync(`${o.src}/stucco.webp`),
    texs.loadAsync(`${o.src}/deck.webp`),
  ])
  for (const t of [stucco, deck]) {
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy())
  }

  /* materials */
  type Look = { map?: THREE.Texture; size?: number; ao?: boolean; floor?: boolean; plain?: boolean }
  const dress = <M extends THREE.MeshStandardMaterial>(m: M, k: Look = {}): M => {
    m.clippingPlanes = [cut]
    m.clipShadows = false
    m.vertexColors = !!k.ao
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uTex: { value: k.map ?? null }, uDeck: { value: deck } })
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;')
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;\n#endif\nvW=(modelMatrix*wq).xyz;vWN=normalize(mat3(modelMatrix)*wn);',
        )
      const tri = `vec3 tri(sampler2D t,float z){vec3 w=pow(abs(normalize(vWN)),vec3(6.));w/=w.x+w.y+w.z;return texture2D(t,vW.zy/z).rgb*w.x+texture2D(t,vW.xz/z).rgb*w.y+texture2D(t,vW.xy/z).rgb*w.z;}`
      const size = (k.size ?? 4.2).toFixed(2)
      const tex = k.floor
        ? // timber inside the balcony line, stucco on the slab edge beyond it
          `vec2 q=vec2(abs(vW.x)-5.3,vW.z-6.85);float e=max(abs(vW.x)-7.66,max(vW.z-9.2,-6.45-vW.z));if(q.x>0.&&q.y>0.)e=max(e,length(q)-2.36);diffuseColor.rgb=mix(texture2D(uDeck,vW.xz/vec2(1.12,2.24)).rgb,tri(uTex,4.2),step(0.,e));`
        : k.map
          ? `diffuseColor.rgb*=tri(uTex,${size});`
          : ''
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vW;varying vec3 vWN;uniform sampler2D uTex;uniform sampler2D uDeck;uniform float uOpen,uGlow,uSel,uHov;uniform vec3 uSelA,uSelB,uHovA,uHovB;float inBox(vec3 a,vec3 b){vec3 s=step(a,vW)*step(vW,b);return s.x*s.y*s.z;}\n${tri}`,
        )
        .replace('#include <color_fragment>', `float ao=1.;\n${k.ao ? `ao=mix(vColor.r,max(vColor.r,.78),uOpen*step(3.,vW.y));` : ''}\n${tex}`)
        .replace(
          '#include <aomap_fragment>',
          `reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;
          float room=step(abs(vW.x),7.3)*step(-6.1,vW.z)*step(vW.z,6.62)*step(3.1,vW.y)*step(vW.y,16.6);
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.32)*uGlow*(room*.95+(1.-room)*smoothstep(3.6,0.,vW.z-6.6)*step(6.6,vW.z)*step(abs(vW.x),7.6)*step(3.1,vW.y)*step(vW.y,16.6)*.2);
          float hl=max(uSel*inBox(uSelA,uSelB),uHov*inBox(uHovA,uHovB));
          totalEmissiveRadiance+=vec3(.94,.42,.16)*hl*.13;`,
        )
        // a floor cut open reads like a plan: whatever the cut runs through is solid ink
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${k.plain ? '' : 'if(uOpen>.5&&!gl_FrontFacing)gl_FragColor=vec4(.13,.09,.065,1.);'}`)
    }
    m.customProgramCacheKey = () => JSON.stringify([k.size, k.ao, k.floor, k.plain, !!k.map])
    return m
  }
  const std = (color: number, roughness: number, x: THREE.MeshStandardMaterialParameters = {}, k: Look = {}) =>
    dress(new T.MeshStandardMaterial({ color, roughness, ...x }), { ao: true, ...k })
  const two = { side: T.DoubleSide }
  const card = { ...two, metalness: 0 }
  const mats: Record<string, THREE.Material> = {
    stucco: std(0xffffff, 0.86, two, { map: stucco }),
    stucco2: std(0xfffaf2, 0.9, two, { map: stucco }),
    plaster: std(0xf4ece0, 0.95, two),
    floor: std(0xffffff, 0.7, two, { map: stucco, floor: true }),
    paving: std(0xf3ebe0, 0.95, two, { map: stucco, size: 4 }),
    bronze: std(0x2b241f, 0.42, { metalness: 0.55, ...two }, { plain: true }),
    steel: std(0x4a2f20, 0.5, { metalness: 0.5, ...two }, { plain: true }),
    timberdark: std(0x6b4029, 0.62, {}, { plain: true }),
    oak: std(0xa9794f, 0.6, {}),
    linen: std(0xf3eadc, 1),
    soil: std(0x4a392b, 1),
    pv: std(0x141c33, 0.16, { metalness: 0.45 }, { plain: true }),
    tank: std(0xd9d9d6, 0.24, { metalness: 0.9 }, { plain: true }),
    pooltile: std(0x7fd0cb, 0.5),
    bark: std(0x6d5744, 1, {}, { plain: true }),
    leaf: std(0x6b7f50, 0.8, card, { plain: true }),
    olive: std(0x8a9a72, 0.8, card, { plain: true }),
    lav: std(0x8f8aa6, 0.85, card, { plain: true }),
    treebark: std(0x6d5744, 1, {}, { ao: false, plain: true }),
    treeleaf: std(0x5f7046, 0.9, card, { ao: false, plain: true }),
    sheer: std(0xfff8ec, 1, { ...two, transparent: true, opacity: 0.72, depthWrite: false }, { ao: false, plain: true }),
    glass: std(0x2f3230, 0.04, { metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, envMapIntensity: 2.2 }, { ao: false, plain: true }),
    rail: std(0xcfe0da, 0.04, { transparent: true, opacity: 0.17, depthWrite: false, envMapIntensity: 1.5 }, { ao: false, plain: true }),
    water: std(0x49c3c4, 0.05, { transparent: true, opacity: 0.72, depthWrite: false }, { ao: false, plain: true }),
  }

  /* the building */
  const glassy = new Set(['glass', 'rail', 'sheer', 'water'])
  const model = gltf.scene
  const tree: THREE.Mesh[] = []
  model.traverse((n) => {
    const m = n as THREE.Mesh
    if (!m.isMesh) return
    const name = m.name in mats ? m.name : (m.parent?.name ?? '')
    m.material = mats[name] ?? mats.stucco
    m.castShadow = !glassy.has(name)
    m.receiveShadow = name !== 'glass' && name !== 'rail'
    m.renderOrder = name === 'sheer' ? 1 : name === 'glass' ? 2 : name === 'rail' ? 3 : 0
    if (name.startsWith('tree')) tree.push(m)
  })
  scene.add(model)
  // the two tall trees of the model's planters, then the same tree along the street
  model.updateMatrixWorld(true)
  const spots: [number, number, number, number, number][] = [
    [-7.1, 3.0, -7.8, 1, 0],
    [-7.05, 13.35, -7.9, 0.75, 2.1],
    [-11.6, 0, -9.4, 0.62, 1],
    [-11.6, 0, 2.6, 0.62, 4],
    [3.4, 0, 13.2, 0.5, 2.7],
    [14.6, 0, -3, 0.95, 3.4],
    [13.6, 0, -10, 0.8, 0.7],
    [4, 0, -17, 1, 1.9],
  ].slice(0, phone ? 5 : 8) as [number, number, number, number, number][]
  for (const m of tree) {
    const im = new T.InstancedMesh(m.geometry, m.material, spots.length)
    const local = m.matrixWorld.clone()
    spots.forEach(([x, y, z, s, r], i) => {
      const w = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), r), new T.Vector3(s, s, s))
      im.setMatrixAt(i, w.multiply(local))
    })
    im.castShadow = im.receiveShadow = true
    im.frustumCulled = false
    m.removeFromParent()
    scene.add(im)
  }

  /* the street around it, fading into the page */
  const fade = (m: THREE.MeshStandardMaterial, r0: number, r1: number) => {
    m.transparent = true
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;')
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>\ngl_FragColor.a*=1.-smoothstep(${r0.toFixed(1)},${r1.toFixed(1)},length(vW.xz-vec2(-1.,1.)));`)
    }
    m.customProgramCacheKey = () => `fade${r0}-${r1}`
    return m
  }
  const flat = (shape: THREE.Shape, color: number, y: number) => {
    const m = new T.Mesh(new T.ShapeGeometry(shape, 16), fade(new T.MeshStandardMaterial({ color, roughness: 1 }), 24, 46))
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    m.receiveShadow = true
    scene.add(m)
  }
  // plot corner: left edge x, front edge z, radius of the curve between them
  const corner = (x: number, z: number, r: number) => {
    const s = new T.Shape()
    s.moveTo(60, 60)
    s.lineTo(x, 60)
    s.lineTo(x, -z + r)
    s.absarc(x + r, -z + r, r, Math.PI, Math.PI * 1.5, false)
    s.lineTo(60, -z)
    s.closePath()
    return s
  }
  flat(corner(-60, 60, 2), 0xe6dac8, -0.36)
  flat(corner(-19.8, 21.2, 11), 0xa79d92, -0.33)
  flat(corner(-12.8, 14.2, 6), 0xe3d8c8, -0.25)
  flat(corner(-10.7, 12, 3.6), 0xd9cdb9, -0.24)
  const plain = fade(new T.MeshStandardMaterial({ color: 0xf3eadd, roughness: 1 }), 26, 44)
  for (const [w, h, d, x, z] of [
    [13, 6.4, 11, 21, -3],
    [11, 6.2, 10, 20, -17],
    [14, 6.4, 10, 2, -26],
    [10, 3.6, 12, -28, -12],
    [10, 6.4, 11, -33, 3],
  ] as const) {
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), plain)
    b.position.set(x, h / 2 - 0.3, z)
    b.castShadow = b.receiveShadow = true
    scene.add(b)
  }

  /* light: one sun and a soft sky that the glass reflects */
  const sun = new T.DirectionalLight(DAY.sun, DAY.sunI)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096)
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -22, near: 1, far: 130 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 2.5
  sun.target.position.set(0, 6, 0)
  scene.add(sun, sun.target)
  const skyScene = new T.Scene()
  skyScene.add(
    new T.Mesh(
      new T.SphereGeometry(50, 32, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;void main(){float h=p.y;vec3 c=h>0.?mix(vec3(1.16,1.08,.98),vec3(.66,.8,1.02),pow(h,.55)):mix(vec3(.62,.52,.42),vec3(.4,.33,.26),pow(-h,.5));float roofs=step(h,.05+.035*step(.5,fract(sin(floor(atan(p.x,p.z)*6.))*43.7)))*step(0.,h);c=mix(c,vec3(.72,.64,.55),roofs);c+=vec3(2.2,1.7,1.1)*pow(max(dot(p,normalize(vec3(-.6,.55,.6))),0.),24.);gl_FragColor=vec4(c,1.);}',
      }),
    ),
  )
  const pm = new T.PMREMGenerator(ren)
  const env = pm.fromScene(skyScene, 0.01)
  scene.environment = env.texture
  pm.dispose()

  /* the eight homes, as invisible boxes to point at */
  const homes = FLOORS.flatMap(([a, b], f) =>
    [0, 1].map((s) => ({
      code: `${f + 1}0${s + 1}`,
      f,
      a: new T.Vector3(s ? 0 : -7.75, a - 0.06, -6.35),
      b: new T.Vector3(s ? 7.75 : 0, b, 9.3),
    })),
  )
  const hit = homes.map((h) => new T.Box3(h.a, h.b))
  const ray = new T.Raycaster()
  const pick = (x: number, y: number) => {
    const r = cv.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), cam)
    let best: (typeof homes)[number] | null = null
    let d = 1e9
    const p = new T.Vector3()
    homes.forEach((h, i) => {
      if (h.a.y > cut.constant) return
      if (ray.ray.intersectBox(hit[i], p) && p.distanceTo(cam.position) < d) {
        d = p.distanceTo(cam.position)
        best = h
      }
    })
    return best as (typeof homes)[number] | null
  }

  /* camera */
  const C = { th: -0.72, ph: 0.2, r: 62, x: 0, y: 8.6, z: 0 }
  const G = { ...C }
  let zoom = 1
  let shown: string | null = null
  let sel: string | null = null
  let open = false
  let dusk = false
  let dirty = true
  let shade = true
  let touched = reduce
  const frame = () => {
    const h = homes.find((q) => q.code === sel)
    const n = narrow()
    const s = h ? (h.a.x < 0 ? -1 : 1) : 0
    if (h && open) Object.assign(G, { x: s * 3.7, y: h.a.y, z: 2, r: n ? 64 : 43, ph: 1.12, th: 0 })
    else if (h) Object.assign(G, { x: s * 3, y: h.a.y + 1.2, z: 3, r: n ? 56 : 38, ph: 0.2, th: s * 0.55 })
    else Object.assign(G, { x: 0, y: 8.6, z: 0, r: n ? 92 : 62, ph: 0.2, th: sel === shown ? G.th : -0.72 })
    shown = sel
    dirty = true
  }
  const apply = () => {
    const h = homes.find((q) => q.code === sel)
    cut.constant = h && open ? h.a.y + 2.1 : 99
    U.uOpen.value = h && open ? 1 : 0
    U.uSel.value = h ? (open ? 0.55 : 1) : 0
    if (h) {
      U.uSelA.value.copy(h.a)
      U.uSelB.value.copy(h.b)
    }
    const L = dusk ? DUSK : DAY
    bg.set(L.bg)
    sun.color.set(L.sun)
    sun.intensity = L.sunI
    sun.position.fromArray(L.dir).add(sun.target.position)
    scene.environmentIntensity = L.env
    U.uGlow.value = L.glow
    // an opened floor is lit from above, without the shadow of the floors taken away
    for (const m of Object.values(mats)) (m as THREE.MeshStandardMaterial).clipShadows = !!h && open
    shade = dirty = true
  }

  const resize = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight
    if (!w || !h) return
    ren.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    frame()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(stage)

  let raf = 0
  let on = true
  let last = 0
  const draw = () => {
    cam.position.set(C.x + Math.sin(C.th) * Math.cos(C.ph) * C.r * zoom, Math.max(0.6, C.y + Math.sin(C.ph) * C.r * zoom), C.z + Math.cos(C.th) * Math.cos(C.ph) * C.r * zoom)
    cam.lookAt(C.x, C.y, C.z)
    if (shade) ren.shadowMap.needsUpdate = true
    shade = false
    ren.render(scene, cam)
  }
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    if (!on) return
    if (!touched && !sel) {
      G.th += dt * 0.07
      dirty = true
    }
    const k = reduce ? 1 : 1 - Math.exp(-dt * 5)
    let far = 0
    for (const q of ['th', 'ph', 'r', 'x', 'y', 'z'] as const) {
      const d = G[q] - C[q]
      C[q] += d * k
      far = Math.max(far, Math.abs(d) * (q === 'th' || q === 'ph' ? 40 : 1))
    }
    if (far > 0.004 || dirty) {
      dirty = false
      draw()
    }
  }
  const io = new IntersectionObserver(([e]) => {
    on = e.isIntersecting
    dirty = true
  })
  io.observe(stage)

  /* hands: drag turns, a tap picks, pinch zooms; a plain wheel or a vertical swipe still scrolls the page */
  const off: (() => void)[] = []
  const listen = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void, x?: AddEventListenerOptions) => {
    cv.addEventListener(k, f, x)
    off.push(() => cv.removeEventListener(k, f, x))
  }
  const fingers = new Map<number, { x: number; y: number }>()
  let down: { x: number; y: number; th: number; ph: number } | null = null
  let moved = 0
  let pinch = 0
  const spread = () => {
    const [a, b] = [...fingers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  const setZoom = (z: number) => {
    zoom = Math.max(0.45, Math.min(1.5, z))
    dirty = true
  }
  const hover = (h: (typeof homes)[number] | null, x = 0, y = 0) => {
    const v = h && h.code !== sel ? 0.6 : 0
    if (h) {
      U.uHovA.value.copy(h.a)
      U.uHovB.value.copy(h.b)
    }
    U.uHov.value = v
    dirty = true
    o.onHover(h?.code ?? null, x, y)
  }
  listen('pointerdown', (e) => {
    touched = true
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.size === 2) {
      pinch = spread() * zoom
      down = null
      return
    }
    down = { x: e.clientX, y: e.clientY, th: G.th, ph: G.ph }
    moved = 0
    cv.setPointerCapture(e.pointerId)
  })
  listen('pointermove', (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.size === 2) return setZoom(pinch / Math.max(20, spread()))
    if (down) {
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy))
      G.th = down.th - dx * 0.006
      G.ph = Math.max(0.02, Math.min(1.35, down.ph + dy * 0.004))
      if (moved > 5) hover(null)
      return
    }
    if (e.pointerType !== 'mouse') return
    const r = stage.getBoundingClientRect()
    hover(pick(e.clientX, e.clientY), e.clientX - r.left, e.clientY - r.top)
  })
  const up = (e: PointerEvent) => {
    fingers.delete(e.pointerId)
    if (down && moved < 6 && e.type === 'pointerup') {
      const h = pick(e.clientX, e.clientY)
      if (h) o.onPick(h.code)
    }
    down = null
  }
  listen('pointerup', up)
  listen('pointercancel', up)
  listen('pointerleave', () => !down && hover(null))
  listen('wheel', (e) => {
    if (!e.ctrlKey) return
    e.preventDefault()
    setZoom(zoom * (1 + e.deltaY * 0.004))
  }, { passive: false })
  listen('keydown', (e) => {
    const turn = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]
    if (!turn) return
    e.preventDefault()
    touched = true
    G.th += turn[0]
    G.ph = Math.max(0.02, Math.min(1.35, G.ph + turn[1]))
  })

  resize()
  apply()
  Object.assign(C, G)
  draw()
  raf = requestAnimationFrame(tick)

  return {
    /** choose a home (or none) and whether its floor is opened from above */
    show(code: string | null, inside: boolean) {
      if (code !== sel || inside !== open) {
            sel = code
        open = inside && !!code
        zoom = 1
        if (code) touched = true
        U.uHov.value = 0
        apply()
        frame()
        // take the short way round
        const turn = Math.PI * 2
        C.th = (((C.th - G.th + Math.PI) % turn) + turn) % turn + G.th - Math.PI
      }
    },
    evening(v: boolean) {
      dusk = v
      apply()
    },
    zoomBy(f: number) {
      touched = true
      setZoom(zoom * f)
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      off.forEach((f) => f())
      scene.traverse((n) => (n as THREE.Mesh).geometry?.dispose())
      Object.values(mats).forEach((m) => m.dispose())
      stucco.dispose()
      deck.dispose()
      env.dispose()
      ren.dispose()
    },
  }
}
