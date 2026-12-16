// The 3D view behind the residence selector. Stand-in massing (not the
// architect's design): a white terraced block by the sea, one tinted volume per
// residence, real sun position for Limassol by hour and season.
// Imperative on purpose: React owns the panel, this owns the canvas.

import type * as THREE from 'three'

export type Unit = {
  id: string
  t: string
  floor: number
  beds: number
  area: number
  st: 'available' | 'reserved' | 'sold'
  price: number
  showPrice: boolean
  face: string
  x0: number
  x1: number
  lit: boolean
}

export type Paint = { sel: string | null; hov: string | null; mode: 'site' | 'bld'; match: (u: Unit) => boolean }

type Opts = {
  canvas: HTMLCanvasElement
  stage: HTMLElement
  units: Unit[]
  floors: number
  latitude: number
  start: { angle: number; distance: number; tilt: number }
  pois: { pos: [number, number, number] }[]
  reduce: boolean
  onPick: (id: string) => void
  onHover: (id: string | null) => void
  onTip: (u: Unit | null, x: number, y: number) => void
  onHour: (h: number, playing: boolean) => void
  onTouch: () => void
  pinEls: () => HTMLElement[]
}

export const FH = 3.3
export const G0 = 3.6

export function createScene(T: typeof THREE, o: Opts) {
  const { canvas: cv, stage, units: U, floors: FLOORS, reduce } = o
  const narrow = () => innerWidth < 700
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' })
  ren.setPixelRatio(Math.min(devicePixelRatio, narrow() ? 1.6 : 2))
  ren.shadowMap.enabled = true
  ren.shadowMap.type = T.PCFShadowMap
  ren.toneMapping = T.NeutralToneMapping
  ren.toneMappingExposure = 1
  const scene = new T.Scene()
  const cam = new T.PerspectiveCamera(32, 1, 1, 3000)
  scene.fog = new T.Fog(0xf5f1ea, 260, 900)

  /* sky dome */
  const skyU = { top: { value: new T.Color(0xfbf8f3) }, bot: { value: new T.Color(0xf3ece2) } }
  scene.add(
    new T.Mesh(
      new T.SphereGeometry(1400, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: skyU,
        vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,pow(max(h,0.),.55)),1.);}',
      }),
    ),
  )
  const hemi = new T.HemisphereLight(0xffffff, 0xeadfd0, 1.9)
  scene.add(hemi)
  const sun = new T.DirectionalLight(0xffffff, 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 600 })
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.05
  sun.shadow.radius = 2
  scene.add(sun, sun.target)

  const M = (c: number, r = 0.9, x: THREE.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...x })
  const white = M(0xf7f4ef, 0.92),
    white2 = M(0xefebe4, 0.95),
    stone = M(0xe9e3d9, 1),
    path = M(0xddd6ca, 1),
    sage = M(0xc4c6ae, 1),
    olive = M(0x9da082, 1)
  const glass = M(0xb2aca3, 0.12),
    glassLit = M(0xb2aca3, 0.12, { emissive: new T.Color(0xffc78a), emissiveIntensity: 0 })
  const water = M(0xd5dcd8, 0.25, { metalness: 0.05 }),
    pool = M(0xcfe0dc, 0.2)
  const rail = new T.MeshStandardMaterial({ color: 0xdfe5e2, roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false })
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, cast = true, rec = true) => {
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), m)
    b.position.set(x, y, z)
    b.castShadow = cast
    b.receiveShadow = rec
    scene.add(b)
    return b
  }

  /* ground, coast and sea */
  const gnd = new T.Mesh(new T.PlaneGeometry(1600, 760), stone)
  gnd.rotation.x = -Math.PI / 2
  gnd.position.set(0, 0, 62 - 380)
  gnd.receiveShadow = true
  scene.add(gnd)
  const sea = new T.Mesh(new T.PlaneGeometry(1600, 1100), water)
  sea.rotation.x = -Math.PI / 2
  sea.position.set(0, -0.9, 62 + 550)
  sea.receiveShadow = true
  scene.add(sea)
  box(1600, 1, 8, white2, 0, -0.4, 58, false)
  box(1600, 0.2, 26, path, 0, 0.02, -40, false)
  box(46, 0.12, 30, white2, 0, 0.07, 14, false) // podium deck
  box(16, 0.3, 6, pool, 0, 0.12, 22, false) // pool
  for (let i = 0; i < 6; i++) {
    box(0.8, 0.3, 2, white, -6 + i * 2.4, 0.25, 27, true)
    const u = new T.Mesh(new T.ConeGeometry(1.3, 0.6, 10), white)
    u.position.set(-6 + i * 2.4, 2.6, 25.6)
    u.castShadow = true
    scene.add(u)
    box(0.08, 2.3, 0.08, white, -6 + i * 2.4, 1.3, 25.6)
  }

  /* building: lobby, floors, penthouse */
  box(37, G0, 12.5, glass, 0, G0 / 2, 0, true)
  box(39.4, 0.35, 15.4, white, 0, G0, 0)
  for (let i = 0; i < 8; i++) box(0.6, G0, 0.6, white, -18.4 + i * 5.25, G0 / 2, 6.6)
  for (let f = 1; f <= FLOORS; f++) {
    const y0 = G0 + (f - 1) * FH
    box(40.4, 0.34, 17.8, white, 0, y0 + FH, 1.2)
    box(39, FH - 0.34, 3.4, white, 0, y0 + FH / 2, -5.8)
    box(39.6, 1.05, 0.06, rail, 0, y0 + 0.17 + 0.52, 10.05, false, false)
    for (const x of [-19.5, -10.5, -3, 3, 10.5, 19.5]) box(0.28, FH - 0.34, 2.5, white, x, y0 + FH / 2, 8.85)
    for (let k = 0; k < 9; k++) box(1.4, 0.5, 0.5, olive, -17 + k * 4.25, y0 + 0.42, 9.45)
  }
  box(40.4, 0.34, 17.8, white, 0, G0, 1.2)
  const yP = G0 + FLOORS * FH
  box(39, FH - 0.3, 3.4, white, 0, yP + FH / 2, -5.8)
  box(40, 0.4, 15.6, white, 0, yP + FH + 0.2, 0)
  for (let k = 0; k < 22; k++) box(0.18, 0.28, 9, white, -18.9 + k * 1.8, yP + FH + 0.9, 2.6)
  for (const x of [-19, 0, 19]) box(0.3, 0.9, 0.3, white, x, yP + FH + 0.6, 7)
  box(39.6, 1.05, 0.06, rail, 0, yP + 0.17 + 0.52, 10.05, false, false)
  for (let k = 0; k < 9; k++) box(1.4, 0.5, 0.5, olive, -17 + k * 4.25, yP + 0.42, 9.45)

  /* residences: glazing plus a status skin you can hover and pick */
  const cSun = new T.Color(0xef7f3e),
    cRes = new T.Color(0x9b9086),
    cSold = new T.Color(0x2e2926)
  const eSel = new T.LineBasicMaterial({ color: 0xef7f3e }),
    eHov = new T.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.6 })
  const skinG = new T.BoxGeometry(1, 1, 1),
    edgeG = new T.EdgesGeometry(skinG)
  type Rig = { u: Unit; skin: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>; edge: THREE.LineSegments; op: number; to: number }
  const rigs: Rig[] = []
  const byId = new Map<string, Rig>()
  for (const u of U) {
    const y0 = G0 + (u.floor - 1) * FH,
      w = u.x1 - u.x0,
      cx = (u.x0 + u.x1) / 2,
      zf = u.t === 'P' ? 5 : 7.5,
      zb = -4.1,
      d = zf - zb
    box(w - 0.16, FH - 0.36, d, white, cx, y0 + FH / 2, zb + d / 2)
    box(w * 0.86, FH * 0.74, 0.08, u.lit ? glassLit : glass, cx, y0 + 0.18 + (FH * 0.74) / 2 + 0.06, zf + 0.05, false, true)
    const skin = new T.Mesh(skinG, new T.MeshBasicMaterial({ color: 0xef7f3e, transparent: true, opacity: 0, depthWrite: false }))
    const zs = u.t === 'P' ? 9.6 : 10.1
    skin.scale.set(w - 0.1, FH - 0.06, zs - zb + 0.1)
    skin.position.set(cx, y0 + FH / 2 + 0.02, zb + (zs - zb) / 2)
    skin.renderOrder = 2
    skin.userData.id = u.id
    scene.add(skin)
    const edge = new T.LineSegments(edgeG, eHov)
    edge.scale.copy(skin.scale)
    edge.position.copy(skin.position)
    edge.visible = false
    scene.add(edge)
    const r = { u, skin, edge, op: 0, to: 0 }
    rigs.push(r)
    byId.set(u.id, r)
  }
  const skins = rigs.map((r) => r.skin)

  /* trees, neighbours, marina */
  const tg = new T.IcosahedronGeometry(1, 1),
    trunk = new T.CylinderGeometry(0.12, 0.16, 1, 6)
  const tree = (x: number, z: number, s: number) => {
    const c = new T.Mesh(tg, sage)
    c.scale.set(s * 1.6, s * 1.4, s * 1.6)
    c.position.set(x, s * 2.6, z)
    c.castShadow = c.receiveShadow = true
    scene.add(c)
    const t = new T.Mesh(trunk, white2)
    t.scale.y = s * 2
    t.position.set(x, s, z)
    t.castShadow = true
    scene.add(t)
  }
  let ts = 5
  const tr = () => {
    ts = (ts * 16807) % 2147483647
    return (ts - 1) / 2147483646
  }
  for (let i = 0; i < 46; i++) {
    const a = tr() * Math.PI * 2,
      r = 26 + tr() * 24,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r * 0.62 + 4
    if (z > 54 || (Math.abs(x) < 24 && z > -12 && z < 32)) continue
    tree(x, z, 0.8 + tr() * 0.7)
  }
  for (let i = 0; i < 14; i++) tree(-30 + i * 4.6, 52, 0.7 + tr() * 0.3)
  for (let gx = -9; gx <= 9; gx++)
    for (let gz = -6; gz <= 1; gz++) {
      const x = gx * 30 + (tr() - 0.5) * 8,
        z = gz * 30 - 40 + (tr() - 0.5) * 8
      if (Math.abs(x) < 44 && z > -60) continue
      if (tr() < 0.22) continue
      const h = 5 + tr() * (Math.abs(gx) < 4 ? 22 : 12),
        w = 10 + tr() * 12,
        d = 10 + tr() * 10
      box(w, h, d, white2, x, h / 2, z, true, true)
    }
  for (const x of [-150, -110, -80, 60, 90, 130, 160])
    if (tr() < 0.8) {
      const h = 6 + tr() * 10
      box(14 + tr() * 8, h, 12, white2, x, h / 2, 26 + tr() * 14)
    }
  box(4, 0.8, 120, white2, 70, 0.1, 118)
  box(70, 0.8, 4, white2, 105, 0.1, 176)
  box(3, 0.8, 80, white2, 140, 0.1, 124)
  const hullG = new T.CapsuleGeometry(1.2, 6, 4, 8),
    mastG = new T.CylinderGeometry(0.06, 0.06, 9, 4)
  for (let i = 0; i < 9; i++) {
    const z = 90 + i * 10
    for (const [x, s] of [
      [78, 1],
      [132, -1],
    ]) {
      const hull = new T.Mesh(hullG, white)
      hull.rotation.z = Math.PI / 2
      hull.scale.set(1, 1, 0.7)
      hull.position.set(x + s * 2, 0.2, z)
      hull.castShadow = true
      scene.add(hull)
      if (i % 2 === 0) {
        const m = new T.Mesh(mastG, white)
        m.position.set(x + s * 2, 4.8, z)
        m.castShadow = true
        scene.add(m)
      }
    }
  }

  /* light by hour and season */
  const lat = (o.latitude * Math.PI) / 180
  const sm = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  const cA = new T.Color(),
    cB = new T.Color(),
    tmp = new T.Color()
  const dayTop = new T.Color(0xfbf8f3),
    dayBot = new T.Color(0xf3ece2),
    duskTop = new T.Color(0xf4e0d0),
    duskBot = new T.Color(0xf4c6a2),
    nightTop = new T.Color(0x1d1b22),
    nightBot = new T.Color(0x3a2c2a)
  let hour = 16,
    summer = true,
    playing = false
  function light() {
    const dec = ((summer ? 23.4 : -23.4) * Math.PI) / 180,
      noon = summer ? 12.8 : 11.8,
      H = ((hour - noon) * 15 * Math.PI) / 180
    const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H))
    const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat))
    sun.position.set(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(300)
    sun.target.position.set(0, 0, 0)
    const day = sm(-0.02, 0.5, el),
      up = sm(-0.04, 0.06, el),
      night = 1 - sm(-0.16, -0.01, el)
    sun.intensity = 3.1 * up
    sun.color.setHex(0xffa25e).lerp(tmp.setHex(0xfff7ee), sm(0.05, 0.6, el))
    hemi.intensity = 0.7 + 1.3 * sm(-0.12, 0.3, el)
    hemi.color.setHex(0xffffff).lerp(tmp.setHex(0x6d6a80), night)
    cA.copy(duskTop).lerp(dayTop, day).lerp(nightTop, night)
    cB.copy(duskBot).lerp(dayBot, day).lerp(nightBot, night)
    skyU.top.value.copy(cA)
    skyU.bot.value.copy(cB)
    ;(scene.fog as THREE.Fog).color.copy(cB)
    water.color.setHex(0xd5dcd8).lerp(tmp.copy(cB).multiplyScalar(0.92), 0.5 * (1 - day) + 0.2)
    glassLit.emissiveIntensity = 1.6 * (1 - sm(-0.06, 0.1, el))
    ren.toneMappingExposure = 1.18 + 0.2 * night
    stage.style.background = '#' + cB.getHexString()
  }
  light()

  /* camera rig: orbit around a target, or stand on a terrace and look out */
  const C = { t: new T.Vector3(0, 13, 0), r: o.start.distance, th: o.start.angle, ph: o.start.tilt, fov: 32, eye: false }
  const pos = new T.Vector3(),
    look = new T.Vector3(),
    wp = new T.Vector3(),
    wl = new T.Vector3()
  const goal = () => {
    if (C.eye) {
      wp.copy(C.t)
      wl.set(C.t.x + Math.sin(C.th) * Math.cos(C.ph) * 30, C.t.y + Math.sin(C.ph) * 30, C.t.z + Math.cos(C.th) * Math.cos(C.ph) * 30)
    } else {
      wl.copy(C.t)
      wp.set(C.t.x + C.r * Math.cos(C.ph) * Math.sin(C.th), C.t.y + C.r * Math.sin(C.ph), C.t.z + C.r * Math.cos(C.ph) * Math.cos(C.th))
    }
  }
  const snap = () => {
    goal()
    pos.copy(wp)
    look.copy(wl)
    cam.fov = C.fov
    cam.updateProjectionMatrix()
  }
  const size = () => {
    const r = stage.getBoundingClientRect()
    if (!r.width) return
    ren.setSize(r.width, r.height, false)
    cam.aspect = r.width / r.height
    cam.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  size()

  /* picking, drag to turn, hover tip */
  let mode: Paint['mode'] = 'bld'
  let touched = false
  const touch = () => {
    touched = true
    o.onTouch()
  }
  const ray = new T.Raycaster(),
    nd = new T.Vector2()
  const pick = (x: number, y: number) => {
    const r = cv.getBoundingClientRect()
    nd.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(nd, cam)
    const h = ray.intersectObjects(skins, false)
    return h.length ? byId.get(h[0].object.userData.id as string)!.u : null
  }
  let down: { x: number; y: number; th: number; ph: number } | null = null,
    moved = 0,
    last = 0
  const ac = new AbortController()
  const on = <K extends keyof HTMLElementEventMap>(t: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void, opt: AddEventListenerOptions = {}) =>
    t.addEventListener(k, f, { ...opt, signal: ac.signal })
  on(cv, 'pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, th: C.th, ph: C.ph }
    moved = 0
    touch()
    cv.setPointerCapture(e.pointerId)
  })
  on(cv, 'pointermove', (e) => {
    if (down) {
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy))
      if (moved > 4) stage.classList.add('drag')
      if (C.eye) {
        C.th = Math.max(-1.3, Math.min(1.3, down.th - dx * 0.004))
        C.ph = Math.max(-0.45, Math.min(0.35, down.ph + dy * 0.003))
      } else {
        C.th = down.th - dx * 0.006
        C.ph = Math.max(0.04, Math.min(1.2, down.ph + dy * 0.004))
      }
      o.onTip(null, 0, 0)
      return
    }
    if (e.pointerType !== 'mouse' || mode !== 'bld' || C.eye) return
    const now = performance.now()
    if (now - last < 40) return
    last = now
    const u = pick(e.clientX, e.clientY)
    o.onHover(u?.id ?? null)
    stage.classList.toggle('hot', !!u)
    const r = stage.getBoundingClientRect()
    o.onTip(u, e.clientX - r.left, e.clientY - r.top)
  })
  on(cv, 'pointerup', (e) => {
    if (!down) return
    stage.classList.remove('drag')
    if (moved < 6 && mode === 'bld' && !C.eye) {
      const u = pick(e.clientX, e.clientY)
      if (u) o.onPick(u.id)
    }
    down = null
  })
  on(cv, 'pointercancel', () => {
    down = null
    stage.classList.remove('drag')
  })
  on(cv, 'pointerleave', () => {
    if (down) return
    o.onHover(null)
    o.onTip(null, 0, 0)
    stage.classList.remove('hot')
  })
  // pinch-zoom on trackpads arrives as ctrl+wheel; plain wheel keeps scrolling the page
  on(
    cv,
    'wheel',
    (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      if (!C.eye) C.r = Math.max(18, Math.min(260, C.r * (1 + e.deltaY * 0.004)))
    },
    { passive: false },
  )

  /* paint: status colour, filter dimming, hover and selection */
  let state: Paint = { sel: null, hov: null, mode: 'bld', match: () => true }
  function paint(p: Paint) {
    state = p
    mode = p.mode
    const bld = p.mode === 'bld'
    for (const r of rigs) {
      const u = r.u,
        m = p.match(u)
      let c = u.st === 'available' ? cSun : u.st === 'reserved' ? cRes : cSold
      let op = !bld ? 0 : m ? (u.st === 'available' ? 0.34 : 0.3) : 0.04
      if (p.hov === u.id && bld) op = Math.max(op, 0.7)
      if (p.sel === u.id) {
        c = cSun
        op = 0.82
      }
      r.skin.material.color.copy(c)
      r.to = op
      r.edge.visible = bld && (p.sel === u.id || p.hov === u.id)
      r.edge.material = p.sel === u.id ? eSel : eHov
    }
  }

  /* framing */
  const unitY = (u: Unit) => G0 + (u.floor - 1) * FH
  const frameSite = () => {
    const n = narrow()
    C.eye = false
    C.t.set(n ? 8 : 18, 2, n ? -18 : 22)
    C.r = n ? 240 : 205
    C.ph = 0.62
    C.fov = 32
  }
  const frameBuilding = () => {
    C.eye = false
    C.t.set(0, 13, 0)
    C.r = narrow() ? 120 : 82
    C.ph = 0.2
    C.fov = 32
  }
  const frameUnit = (u: Unit) => {
    C.eye = false
    C.t.set((u.x0 + u.x1) / 2, unitY(u) + FH / 2, 6)
    C.r = (u.t === 'P' ? 1.5 : 1) * (narrow() ? 52 : 36)
    C.ph = 0.14
    C.th = (u.x0 + u.x1) / 2 / 60
    C.fov = 32
  }
  const eyeView = (u: Unit) => {
    C.eye = true
    C.t.set((u.x0 + u.x1) / 2, unitY(u) + 1.6, 9.4)
    C.th = u.face === 'South-west' ? -0.35 : u.face === 'South-east' ? 0.35 : 0
    C.ph = -0.06
    C.fov = 58
  }
  const focus = (p: [number, number, number]) => {
    C.eye = false
    C.t.set(p[0], p[1], p[2])
    C.r = narrow() ? 90 : 70
    C.ph = 0.42
    touch()
  }
  const nudge = (dth: number, dr = 1) => {
    touch()
    if (C.eye) C.th = Math.max(-1.3, Math.min(1.3, C.th + dth * 0.6))
    else {
      C.th += dth
      C.r = Math.max(18, Math.min(260, C.r * dr))
    }
  }

  /* site pins follow their 3D anchors */
  const pv = new T.Vector3()
  const pins = () => {
    if (mode !== 'site') return
    const r = stage.getBoundingClientRect()
    o.pinEls().forEach((el, i) => {
      const p = o.pois[i]
      if (!p) return
      pv.set(p.pos[0], p.pos[1], p.pos[2]).project(cam)
      const vis = pv.z < 1 && Math.abs(pv.x) < 1.05 && Math.abs(pv.y) < 1.05
      el.style.transform = `translate(${((pv.x + 1) / 2) * r.width - 22}px,${((1 - pv.y) / 2) * r.height - 22}px)`
      el.style.visibility = vis ? 'visible' : 'hidden'
    })
  }

  /* loop, paused when off screen or the tab is hidden */
  let raf = 0,
    t0 = performance.now(),
    visible = true
  function frame() {
    raf = requestAnimationFrame(frame)
    const now = performance.now(),
      dt = Math.min(0.05, (now - t0) / 1000)
    t0 = now
    if (playing) {
      hour += dt * 1.6
      if (hour >= 21) {
        hour = 21
        playing = false
      }
      light()
      o.onHour(hour, playing)
    }
    if (!touched && !reduce && mode === 'bld' && !state.sel && !C.eye) C.th += dt * 0.05
    goal()
    const k = reduce ? 1 : 1 - Math.pow(0.0018, dt)
    pos.lerp(wp, k)
    look.lerp(wl, k)
    if (Math.abs(cam.fov - C.fov) > 0.01) {
      cam.fov += (C.fov - cam.fov) * k
      cam.updateProjectionMatrix()
    }
    cam.position.copy(pos)
    cam.lookAt(look)
    for (const r of rigs)
      if (Math.abs(r.op - r.to) > 0.002) {
        r.op += (r.to - r.op) * (reduce ? 1 : Math.min(1, dt * 9))
        r.skin.material.opacity = r.op
      }
    ren.render(scene, cam)
    pins()
  }
  const run = () => {
    if (raf || !visible || document.hidden) return
    t0 = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const halt = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) run()
    else halt()
  })
  io.observe(stage)
  const onVis = () => (document.hidden ? halt() : run())
  document.addEventListener('visibilitychange', onVis, { signal: ac.signal })

  frameBuilding()
  C.th = o.start.angle
  snap()
  run()

  return {
    paint,
    frameSite,
    frameBuilding,
    frameUnit,
    eyeView,
    focus,
    nudge,
    snap,
    setHour(h: number) {
      hour = h
      light()
    },
    setSummer(v: boolean) {
      summer = v
      light()
    },
    play(v: boolean) {
      playing = v
      if (v && hour >= 20.9) hour = 6
      o.onHour(hour, playing)
    },
    dispose() {
      halt()
      ac.abort()
      ro.disconnect()
      io.disconnect()
      scene.traverse((x) => {
        const m = x as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((q) => q.dispose())
        else mat?.dispose()
      })
      ren.dispose()
      ren.forceContextLoss()
    },
  }
}

export type Scene = ReturnType<typeof createScene>
