// The 360° viewer of the tour: one picture per room, seen from the middle of a sphere. The screens and controls around it
// are the layer's (layer.js).
// Positions are metres in the building's model: x to the right of the plan, y to the top of the plan, z above the floor.
// A yaw of 0 looks to the top of the plan and grows clockwise.
import type { TourFloor, TourRoom, TourSpot } from '@/lib/tour'

/** What the layer needs from the page: see mount() in layer.js. */
export type LayerConfig = {
  project: string
  emblem: string
  floors: TourFloor[]
  credit?: string
  rooms: TourRoom[]
  back: string
  fine: string[]
  book: { href: string; text: string }
  home: { no: string; floor: string; facts: string; about: string; frame: string; win: string; line: string; thing?: string; thingAt?: number[] }
  words: Record<string, string | string[]>
  /** the parking card: every home with its door's colours. The drawing's data comes in with Tour.tsx, and so does the home a link asks for */
  parking?: { data?: object; open?: string; chosen?: (no: string) => void; homes: { no: string; name: string; floor: string; win: string; frame: string; line: string; ink: string; fact: string; alt: string }[] }
}

type Layer = {
  mount(root: HTMLElement, cfg: LayerConfig & { go(id: string): void; signal: AbortSignal }): void
  room(id: string): void
  spots(list: (TourSpot & { id: string })[]): void
  place(id: string, x: number, y: number, show: boolean): void
  yaw(rad: number): void
  wipe(swap: () => Promise<void>, id: string): Promise<void>
  arrive(): Promise<void>
  looking(on: boolean): void
}
type Hot = TourSpot & { id: string; half: number }

const EYE = 1.55 // metres above the floor, unless a room says otherwise
const TURN = Math.PI * 2
const NEAR = 0.6 // how close one can come (radians across the longer side of the view)
const FAR = 1.9

const VERTEX = 'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}'
// the direction of every point of the view, turned by the pitch and then the yaw, looked up in the picture
const FRAGMENT = `precision highp float;varying vec2 q;uniform sampler2D s;uniform vec2 f,r;
void main(){vec3 d=normalize(vec3(q.x*f.x,1.,q.y*f.y));float c=cos(r.y),n=sin(r.y);d=vec3(d.x,d.y*c-d.z*n,d.y*n+d.z*c);c=cos(r.x);n=sin(r.x);d=vec3(d.x*c+d.y*n,-d.x*n+d.y*c,d.z);
gl_FragColor=vec4(texture2D(s,vec2(atan(d.x,d.y)/6.2831853+.5,.5-asin(clamp(d.z,-1.,1.))/3.1415927)).rgb,1.);}`

const level = (v: number) => Math.max(-1.4, Math.min(1.4, v))
const out = (t: number) => 1 - Math.pow(1 - t, 4)
const both = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Starts the tour in an empty box. Gives back a function that ends it and empties the box again. */
export function startTour(o: { root: HTMLElement; layer: Layer; cfg: LayerConfig; first?: string; onRoom?: (id: string) => void }) {
  const { root, layer: CS, cfg } = o
  const stage = document.createElement('div')
  stage.className = 'cs-stage'
  const c = document.createElement('canvas')
  c.tabIndex = 0
  c.setAttribute('role', 'img')
  c.setAttribute('aria-label', cfg.words.view as string)
  stage.append(c)
  root.append(stage)
  const rooms = cfg.rooms
  const gone = new AbortController()
  const on = { signal: gone.signal }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const tall = innerHeight > innerWidth
  const FIELD = tall ? 1.6 : 1.35

  let gl: WebGLRenderingContext | null = null
  let flat: HTMLCanvasElement | null = null
  let U: { f: WebGLUniformLocation | null; r: WebGLUniformLocation | null } | null = null
  /** what is on screen: a texture, or the picture itself where there is no WebGL */
  let tex: WebGLTexture | HTMLImageElement | null = null
  let R: TourRoom | null = null
  let sharp: HTMLImageElement | null = null // the large picture, waiting for the door to finish opening
  let yaw = 0
  let pit = 0
  let fov = FIELD
  let hot: Hot[] = []
  let dirty = true
  let anim: ((now: number) => void) | null = null
  let vy = 0
  let vp = 0
  let turning = false
  let calls = 0
  let settled = false

  const find = (id: string) => rooms.find((r) => r.id === id)
  const tween = (ms: number, f: (t: number) => void) =>
    new Promise<void>((ok) => {
      if (still || ms <= 0) {
        f(1)
        dirty = true
        return ok()
      }
      const t0 = performance.now()
      anim = (n) => {
        const t = Math.min(1, Math.max(0, (n - t0) / ms))
        f(t)
        dirty = true
        if (t >= 1) {
          anim = null
          ok()
        }
      }
    })

  /* ---------- pictures ---------- */
  const held = new Map<string, Promise<HTMLImageElement>>()
  const picture = (src: string) => {
    let p = held.get(src)
    if (!p) {
      const im = new Image()
      im.decoding = 'async'
      im.src = src
      // a phone short of memory may refuse to decode ahead of time: a picture that has arrived is still used
      p = im.decode().then(
        () => im,
        (e) => {
          if (im.naturalWidth) return im
          throw e
        },
      )
      p.catch(() => held.delete(src))
      held.set(src, p)
    }
    return p
  }

  // the program that turns a picture into a view of the room
  function prepare() {
    try {
      gl = c.getContext('webgl')
    } catch {
      gl = null
    }
    if (gl?.isContextLost()) gl = null
    if (!gl) return
    const g = gl
    const shader = (type: number, source: string) => {
      const s = g.createShader(type)!
      g.shaderSource(s, source)
      g.compileShader(s)
      return s
    }
    const pr = g.createProgram()!
    g.attachShader(pr, shader(g.VERTEX_SHADER, VERTEX))
    g.attachShader(pr, shader(g.FRAGMENT_SHADER, FRAGMENT))
    g.bindAttribLocation(pr, 0, 'p')
    g.linkProgram(pr)
    g.useProgram(pr)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    g.enableVertexAttribArray(0)
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
    U = { f: g.getUniformLocation(pr, 'f'), r: g.getUniformLocation(pr, 'r') }
  }
  prepare()

  // No WebGL, or the phone refuses the picture: the same picture flat, sliding sideways without an end
  function flatten() {
    gl = null
    if (!(tex instanceof HTMLImageElement)) tex = null
    if (!flat) {
      flat = document.createElement('canvas')
      flat.className = 'cs-flat'
      c.after(flat)
    }
    dirty = true
  }
  c.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      if (!gl) return
      flatten()
      again()
    },
    on,
  )
  // back from another app or tab: draw once, in case the phone emptied the picture meanwhile
  document.addEventListener('visibilitychange', () => (dirty = true), on)
  // iPhones take the drawing surface away while another app is in front, and give it back on return
  c.addEventListener(
    'webglcontextrestored',
    () => {
      prepare()
      if (!gl) return
      flat?.remove()
      flat = null
      tex = null
      again()
    },
    on,
  )
  function again() {
    const r = R
    if (r)
      picture(r.src).then((im) => {
        if (R === r) show(im)
      }, () => {})
  }

  function texture(im: HTMLImageElement): WebGLTexture | HTMLImageElement {
    const g = gl
    if (!g) return im
    while (g.getError() !== g.NO_ERROR) if (g.isContextLost()) break
    const max = g.getParameter(g.MAX_TEXTURE_SIZE) as number
    let src: HTMLImageElement | HTMLCanvasElement = im
    if (im.naturalWidth > max) {
      src = document.createElement('canvas')
      src.width = max
      src.height = max / 2
      src.getContext('2d')!.drawImage(im, 0, 0, max, max / 2)
    }
    const t = g.createTexture()
    g.bindTexture(g.TEXTURE_2D, t)
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src)
    for (const [k, v] of [
      [g.TEXTURE_MIN_FILTER, g.LINEAR],
      [g.TEXTURE_MAG_FILTER, g.LINEAR],
      [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
      [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
    ])
      g.texParameteri(g.TEXTURE_2D, k, v)
    if (g.getError() !== g.NO_ERROR || g.isContextLost()) {
      flatten()
      return im
    }
    return t!
  }
  function show(im: HTMLImageElement) {
    const old = tex
    const next = texture(im)
    if (gl && old && !(old instanceof HTMLImageElement)) gl.deleteTexture(old)
    tex = next
    dirty = true
  }

  /* ---------- rooms ---------- */
  // Puts a room on screen. Resolves once a picture of it is drawn: the small one if that is the first to come, which the
  // large one then replaces. Rejects when neither opens: the old room stays as it was, and the layer offers Try again and
  // Go back. Only the newest call counts: a picture for a room the visitor has already left changes nothing.
  async function load(id: string) {
    const r = find(id)!
    const mine = ++calls
    settled = false
    sharp = null
    const large = picture(r.src)
    const got = await Promise.any([large, picture(r.small)])
    if (mine !== calls) return
    settled = true
    R = r
    // a small room is seen wider at first than a large one
    const [y, p, field = FIELD] = (tall ? r.tall : r.wide) ?? [r.yaw, 0]
    yaw = y
    pit = p
    fov = field
    vy = vp = 0
    anim = null
    show(got)
    large.then(
      (im) => {
        if (mine === calls && im !== got) sharp = im
      },
      () => {},
    )
    hot = r.spots.map((s, i) => ({ ...s, id: id + i, half: 0 }))
    CS.spots(hot)
    for (const h of hot) {
      const b = root.querySelector<HTMLElement>(`[data-s="${h.id}"]`)!
      b.style.display = ''
      h.half = b.offsetWidth / 2
      b.style.display = 'none'
    }
    draw()
    o.onRoom?.(id)
    // the rooms next door are fetched now, the ones further away are let go
    const near = r.spots.flatMap((s) => (s.kind === 'walk' ? (find(s.to) ?? []) : []))
    const keep = new Set([r, ...near].flatMap((x) => [x.src, x.small]))
    for (const src of held.keys()) if (!keep.has(src)) held.delete(src)
    for (const x of near) picture(x.small).then(() => picture(x.src)).catch(() => {})
  }
  // Every change of room comes through here. Walking to the room next door first turns towards its doorway.
  async function go(id: string) {
    // while a room is on its way or did not come, Go back asks for the room we are still in
    if (turning || !find(id) || (settled && id === R?.id)) return
    const s = settled ? hot.find((h) => h.kind === 'walk' && h.to === id) : undefined
    if (s && R && !still) {
      turning = true
      const y0 = yaw
      const p0 = pit
      const a = Math.atan2(s.at[0] - R.x, s.at[1] - R.y) - yaw
      const d = Math.atan2(Math.sin(a), Math.cos(a))
      vy = vp = 0
      await tween(120 + Math.abs(d) * 200, (q) => {
        yaw = y0 + d * both(q)
        pit = p0 * (1 - both(q))
      })
      turning = false
    }
    CS.wipe(() => load(id), id)
  }

  /* ---------- drawing ---------- */
  function draw() {
    dirty = false
    const w = stage.clientWidth
    const h = stage.clientHeight
    if (!w || !h || !R) return
    const k = Math.min(devicePixelRatio || 1, 2)
    const cw = Math.floor(w * k)
    const ch = Math.floor(h * k)
    if (c.width !== cw || c.height !== ch) {
      c.width = cw
      c.height = ch
    }
    const t = Math.tan(fov / 2)
    const fx = w > h ? t : (t * w) / h
    const fy = w > h ? (t * h) / w : t
    if (!gl && !flat) flatten()
    if (flat && tex instanceof HTMLImageElement) {
      // the strip: one radian is as wide as on the sphere in the middle of the view
      if (flat.width !== cw || flat.height !== ch) {
        flat.width = cw
        flat.height = ch
      }
      const g = flat.getContext('2d')!
      const sc = Math.max(cw / 2 / fx, ch / Math.PI)
      const fw = sc * TURN
      const fh = sc * Math.PI
      const oy = Math.min(0, Math.max(ch - fh, ch / 2 - fh / 2 + pit * sc))
      let ox = cw / 2 - fw / 2 - yaw * sc
      ox = (((ox % fw) + fw) % fw) - fw
      for (let x = ox; x < cw; x += fw) g.drawImage(tex, 0, 0, tex.naturalWidth, tex.naturalHeight, x, oy, fw + 1, fh)
    }
    if (gl && tex && U) {
      gl.bindTexture(gl.TEXTURE_2D, tex as WebGLTexture)
      gl.viewport(0, 0, cw, ch)
      gl.uniform2f(U.f, fx, fy)
      gl.uniform2f(U.r, yaw, pit)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    CS.yaw(yaw)
    points(w, h, fx, fy)
  }

  // the doorways and the dots stand where they are in the room, clear of the plate and the plan
  function points(w: number, h: number, fx: number, fy: number) {
    const dock = root.querySelector('.cs-dock')!.getBoundingClientRect()
    const sheet = root.querySelector('.cs-plan')
    const plan = sheet && w >= 900 && h >= 560 ? sheet.getBoundingClientRect() : null
    const set: { x: number; y: number; half: number }[] = []
    const C = Math.cos(yaw)
    const S = Math.sin(yaw)
    const P = Math.cos(pit)
    const Q = Math.sin(pit)
    for (const s of hot) {
      const dx = s.at[0] - R!.x
      const dy = s.at[1] - R!.y
      const dz = s.at[2] - (R!.eye ?? EYE)
      const a = dx * C - dy * S
      const b = dx * S + dy * C
      const v = b * P + dz * Q
      const u = dz * P - b * Q
      let x = ((a / v / fx) * 0.5 + 0.5) * w
      let y = (0.5 - (u / v / fy) * 0.5) * h
      if (flat) {
        const sc = Math.max(w / 2 / fx, h / Math.PI)
        x = w / 2 + Math.atan2(a, b) * sc
        y = h / 2 - (Math.atan2(dz, Math.hypot(a, b)) - pit) * sc
      }
      const walk = s.kind !== 'info'
      const half = s.half
      let ok = v > 0.1 && x > half + 8 && x < w - half - 8 && !(plan && x - half < plan.right + 8 && y > plan.top - 26)
      // a near doorway lies below the edge of the view: its button waits just above the plate, in the right direction
      if (ok && walk && x + half > dock.left && x - half < dock.right) y = Math.min(y, dock.top - 16)
      if (walk) y = Math.min(y, h - 34)
      if (ok && walk) for (const p of set) if (Math.abs(p.x - x) < p.half + half + 8 && Math.abs(p.y - y) < 44) y = p.y - 62
      if (!walk && y > dock.top - 26 && x > dock.left - 26 && x < dock.right + 26) ok = false
      ok = ok && y > (walk ? 156 : 122) && y < h - 30
      if (ok && walk) set.push({ x, y, half })
      CS.place(s.id, x, y, ok)
    }
  }

  let raf = 0
  function frame(now: number) {
    anim?.(now)
    if (!fingers.size && (Math.abs(vy) > 2e-4 || Math.abs(vp) > 2e-4)) {
      yaw += vy
      pit = level(pit + vp)
      vy *= 0.93
      vp *= 0.93
      dirty = true
    }
    // the large picture takes a moment to hand over, so it waits until nothing moves
    if (sharp && !anim && !fingers.size && Math.abs(vy) < 2e-4 && !root.querySelector('.cs-wall.on:not(.held)')) {
      const im = sharp
      sharp = null
      show(im)
    }
    if (dirty) draw()
    raf = requestAnimationFrame(frame)
  }

  /* ---------- hands ---------- */
  // drag to look, with a little glide; wheel, two fingers, buttons or plus and minus to come closer
  const fingers = new Map<number, PointerEvent>()
  let gap = 0
  const zoom = (f: number) => {
    if (anim) return
    fov = Math.max(NEAR, Math.min(FAR, fov * f))
    dirty = true
  }
  const step = (f: number) => {
    if (anim) return
    const a = fov
    const b = Math.max(NEAR, Math.min(FAR, fov * f))
    tween(400, (q) => {
      fov = a + (b - a) * out(q)
    })
  }
  for (const g of ['gesturestart', 'gesturechange']) root.addEventListener(g, (e) => e.preventDefault(), { ...on, passive: false })
  c.addEventListener('touchmove', (e) => e.preventDefault(), { ...on, passive: false })
  c.addEventListener(
    'pointerdown',
    (e) => {
      fingers.set(e.pointerId, e)
      c.setPointerCapture(e.pointerId)
      gap = 0
      vy = vp = 0
      CS.looking(true)
    },
    on,
  )
  c.addEventListener(
    'pointermove',
    (e) => {
      const was = fingers.get(e.pointerId)
      if (!was) return
      if (fingers.size === 1 && !anim) {
        const s = (2 * Math.tan(fov / 2)) / Math.max(stage.clientWidth, stage.clientHeight)
        vy = -(e.clientX - was.clientX) * s
        vp = (e.clientY - was.clientY) * s
        yaw += vy
        pit = level(pit + vp)
      }
      fingers.set(e.pointerId, e)
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()]
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        if (gap) zoom(gap / d)
        gap = d
        vy = vp = 0
      }
      dirty = true
    },
    on,
  )
  const lift = (e: PointerEvent) => {
    const was = fingers.get(e.pointerId)
    if (still || (was && e.timeStamp - was.timeStamp > 60)) vy = vp = 0
    fingers.delete(e.pointerId)
    gap = 0
    if (!fingers.size) CS.looking(false)
  }
  c.addEventListener('pointerup', lift, on)
  c.addEventListener('pointercancel', lift, on)
  c.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      zoom(e.deltaY > 0 ? 1.07 : 0.93)
    },
    { ...on, passive: false },
  )
  addEventListener(
    'keydown',
    (e) => {
      // not while a room is on its way, nor while the visitor writes in the envelope above the tour
      const a = document.activeElement
      if (e.ctrlKey || e.metaKey || e.altKey || root.querySelector('.cs-wall.on') || (a && a !== document.body && !root.contains(a))) return
      const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]
      if (k) {
        if (!anim) {
          yaw += k[0]
          pit = level(pit + k[1])
        }
        dirty = true
        e.preventDefault()
      } else if (e.key === '+' || e.key === '=') step(0.8)
      else if (e.key === '-') step(1.25)
      else if (+e.key >= 1 && +e.key <= rooms.length) go(rooms[+e.key - 1].id)
    },
    on,
  )
  const size = new ResizeObserver(() => {
    dirty = true
  })
  size.observe(stage)
  // the plan may have opened or closed
  root.addEventListener(
    'click',
    () => {
      dirty = true
    },
    on,
  )

  /* ---------- begin ---------- */
  CS.mount(root, { ...cfg, go, signal: gone.signal })
  const full = root.querySelector('[data-a=full]')!
  for (const [label, f, d] of [
    [cfg.words.closer as string, 0.8, 'M9 3v12M3 9h12'],
    [cfg.words.further as string, 1.25, 'M3 9h12'],
  ] as const) {
    const b = document.createElement('button')
    b.className = 'cs-pill cs-ico cs-zoom'
    b.setAttribute('aria-label', label)
    b.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d}"/></svg>`
    b.addEventListener('click', () => step(f), on)
    full.before(b)
  }
  const asked = o.first ? find(o.first) : undefined
  const first = asked ?? rooms[0]
  raf = requestAnimationFrame(frame)
  // a link to one room leads straight into it; everyone else stands at the home's front door first
  if (asked) CS.wipe(() => load(first.id), first.id)
  else load(first.id).then(
    () => {
      if (gone.signal.aborted) return
      CS.room(first.id)
      fov = 1
      dirty = true
      CS.arrive()
      root.querySelector('[data-a=enter]')!.addEventListener(
        'click',
        () =>
          tween(1100, (q) => {
            fov = 1 + (FIELD - 1) * out(q)
          }),
        on,
      )
    },
    () => {
      if (!gone.signal.aborted) CS.wipe(() => load(first.id), first.id)
    },
  )

  return () => {
    gone.abort()
    cancelAnimationFrame(raf)
    size.disconnect()
    calls++
    held.clear()
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    root.replaceChildren()
    root.classList.remove('cs', 'looking', 'behind')
  }
}
