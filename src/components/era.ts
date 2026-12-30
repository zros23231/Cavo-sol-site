// Motion layer modelled on the patterns we measured on era-residence.com
// (timings, eases and behaviours only; all code and content here are ours).
// Called from Motion.tsx: `once()` at start-up, `page()` inside each page's
// gsap.context so everything is reverted before the next page renders.

import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import type Lenis from 'lenis'

import { DIR, RTL } from '@/lib/i18n'
import { onBack } from '@/lib/onBack'

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase)
// reveals often get an empty set (a heading with no italic word); that is expected
gsap.config({ nullTargetWarn: false })

/* ---------- tokens ---------- */
export const D = { s: 0.4, m: 0.8, l: 1.2 }
export const STAG = 0.1
export const DELAY = 0.3
CustomEase.create('csInOut', '0.75,0,0.25,1')
CustomEase.create('csOut', '0.25,1,0.5,1')
CustomEase.create('csIn', '0.5,0,0.75,0')
CustomEase.create('csEase', '0.25,0.1,0.25,1')
CustomEase.create('csDive', '0.6,0,0,1')
CustomEase.create('csHor', '0.25,0,0.75,1')
CustomEase.create(
  'csLoad',
  'M0,0,C0,0,0.13,0.34,0.238,0.442,0.305,0.506,0.322,0.514,0.396,0.54,0.478,0.568,0.468,0.56,0.522,0.584,0.572,0.606,0.61,0.719,0.714,0.826,0.798,0.912,1,1,1,1',
)

const desk = () => innerWidth >= 992

/* ---------- languages ----------
   Arabic letters join, so a word must never be cut into letters: where other languages move letter by letter, Arabic
   moves word by word. Sideways movement is multiplied by DIR (-1 where the page reads right to left). */
const BIT = RTL ? 'words' : 'chars'
/** Latin names inside Arabic ("Cavo Sol") stay in one piece: set apart, their words would line up right to left. */
const space = () => {
  try {
    return new RegExp('(?<![A-Za-z]) | (?![A-Za-z])')
  } catch {
    return / (?![A-Za-z])/ // browsers without lookbehind
  }
}
export const WORDS: Pick<SplitText.Vars, 'wordDelimiter'> = RTL ? { wordDelimiter: { delimiter: space(), replaceWith: ' ' } } : {}
/** Split into the smallest pieces this language allows, each with the class `cls`. */
const bits = (el: Element, cls: string, vars: Omit<SplitText.Vars, 'type'> = {}) =>
  SplitText.create(el, RTL ? { ...vars, ...WORDS, type: 'words', wordsClass: `sw ${cls}` } : { ...vars, type: 'words,chars', wordsClass: 'sw', charsClass: cls })
/** A clip shape, mirrored where the page reads right to left. */
const poly = (...pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${RTL ? 100 - x : x}% ${y}%`).join(', ')})`
/** Runs once when `el` comes into a track that moves sideways. */
function whenSeen(el: Element, track: gsap.core.Tween, start: string, fn: () => void) {
  if (!RTL) return void ScrollTrigger.create({ trigger: el, containerAnimation: track, start, once: true, onEnter: fn })
  // ScrollTrigger only measures tracks that travel to the left
  const io = new IntersectionObserver(
    (es) => {
      if (!es.some((e) => e.isIntersecting)) return
      io.disconnect()
      fn()
    },
    { rootMargin: '0px 0px 0px -12%' },
  )
  io.observe(el)
}
/** A cached split is stale once its page context reverted it (its pieces are no longer inside). */
const live = (e: Element, sp: SplitText | undefined, k: 'chars' | 'words' | 'lines') => !!sp && (sp[k].length === 0 || e.contains(sp[k][0] as Element))
type Mode = 'reveal' | 'hide' | 'initial'
type El = Element & { _sp?: SplitText }

/* ---------- text and block reveals ---------- */

/** Display headings: letters turn in on their vertical axis; *italic* words swing in from the right. */
/** SplitText labels the split element for screen readers, but a label is not allowed on a plain
 *  paragraph or div (and is ignored there), so only headings, links and buttons get it; elsewhere the
 *  split words stay readable as they are. */
export const ariaFor = (el: Element): 'auto' | 'none' => (/^(H[1-6]|A|BUTTON|LABEL)$/.test(el.tagName) ? 'auto' : 'none')

export function chars(els: Element[] | NodeListOf<Element>, mode: Mode, delay = DELAY) {
  ;[...els].forEach((e: El, i) => {
    if (!e.textContent?.trim()) return
    // GSAP lifts a hidden piece out to measure it and puts it back before the next element, not before the space: in Arabic,
    // where whole words move, the last two would lose the space between them. What nobody sees needs no movement.
    if (RTL && !e.getClientRects().length) return
    if (!live(e, e._sp, BIT)) e._sp = bits(e, 'sc', { smartWrap: true, aria: ariaFor(e) })
    if (!e._sp) return
    const all = e._sp[BIT] as HTMLElement[]
    const acc = all.filter((c) => c.closest('em'))
    const reg = all.filter((c) => !c.closest('em'))
    const d = delay + i * STAG
    if (mode === 'initial') {
      gsap.set(reg, { opacity: 0, yPercent: 50, rotateY: 90 })
      gsap.set(acc, { opacity: 0, rotateX: 90, x: `${6 * DIR}vw`, transformOrigin: 'center bottom' })
    } else if (mode === 'reveal') {
      gsap.fromTo(reg, { opacity: 0, yPercent: 50, rotateY: 90 }, { opacity: 1, yPercent: 0, rotateY: 0, duration: D.l, delay: d, stagger: STAG / 2, ease: 'csOut', overwrite: true })
      gsap.fromTo(
        acc,
        { opacity: 0, rotateX: 90, x: `${6 * DIR}vw`, transformOrigin: 'center bottom' },
        { opacity: 1, rotateX: 0, x: 0, duration: D.l, delay: d + reg.length * STAG * 0.25, stagger: STAG, ease: 'csOut', overwrite: true },
      )
    } else {
      gsap.to(reg, { opacity: 0, yPercent: -50, rotateY: -90, duration: D.s, delay, stagger: STAG / 4, ease: 'csIn', overwrite: true })
      gsap.to(acc, { opacity: 0, rotateX: -90, x: `${-6 * DIR}vw`, transformOrigin: 'center top', duration: D.s, delay, stagger: STAG / 2, ease: 'csIn', overwrite: true })
    }
  })
}

/** The arch mark draws itself: the two outlines, the cape, the sea line by line, then the sun rises. */
export function drawMark(svg: Element, vars: gsap.TimelineVars = {}) {
  const tl = gsap.timeline(vars)
  svg.querySelectorAll<SVGPathElement>('path[stroke]').forEach((p, i) => {
    const len = p.getTotalLength()
    tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: i < 2 ? 1.5 : 1.1, ease: 'power2.inOut' }, i < 2 ? i * 0.12 : 0.55)
  })
  tl.fromTo(svg.querySelectorAll('line'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.9, ease: 'power4.out', stagger: 0.035 }, 0.5)
  tl.fromTo(svg.querySelector('circle'), { y: 28 }, { y: 0, duration: 1.5, ease: 'csOut' }, 0.65)
  tl.fromTo(svg.querySelectorAll('path:not([stroke])'), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.04, ease: 'csOut' }, 1)
  return tl
}

/* ---------- the Cavo Sol logo in motion ----------
   The emblem's lines keep one fine width at every size (vector-effect: non-scaling-stroke), and such a line is dashed
   in screen pixels, so a line's length is measured in screen pixels too: its length in the drawing times the drawing's
   laid-out scale (transforms left out, so a parent that is scaling in or out doesn't shorten it). The dashes are
   cleared once a line is drawn, so a later resize or a flight to another size never leaves it half drawn. */
const scaleOf = (svg: SVGSVGElement) => {
  const vb = svg.viewBox?.baseVal
  const w = parseFloat(getComputedStyle(svg).width)
  return vb?.width && w ? w / vb.width : 0
}
const lengthOf = (p: SVGGeometryElement) => (p instanceof SVGCircleElement ? 2 * Math.PI * p.r.baseVal.value : p.getTotalLength())
function strokeIn(tl: gsap.core.Timeline, ps: SVGGeometryElement[], k: number, vars: gsap.TweenVars, at: (i: number) => number) {
  ps.forEach((p, i) => {
    const len = lengthOf(p) * k * 1.04 + 2
    // start a few px past the end, so the dash's round cap does not show as a dot before the line draws
    tl.fromTo(p, { strokeDasharray: `${len} ${len + 4000}`, strokeDashoffset: len + 4 }, { strokeDashoffset: 0, ...vars }, at(i))
  })
}

/** The emblem (or the seal around it) draws itself: the circle, the waves one by one, the sun rises out of the sea,
 *  its rays fan out from the middle; on the seal the outer ring follows, then the lettering and the two stars. */
export function drawEmblem(svg: Element, vars: gsap.TimelineVars = {}) {
  const s = svg as SVGSVGElement
  const tl = gsap.timeline(vars)
  const k = scaleOf(s)
  if (!k) return tl
  const q = <T extends Element>(sel: string) => [...s.querySelectorAll<T>(sel)]
  const ring = q<SVGGeometryElement>('.e-ring'),
    outer = q<SVGGeometryElement>('.sl-ring'),
    waves = q<SVGGeometryElement>('.e-wave'),
    rays = q<SVGGeometryElement>('.e-ray'),
    sun = q<SVGGeometryElement>('.e-sun'),
    letters = q('.s-l'),
    stars = q('.s-star')
  strokeIn(tl, ring, k, { duration: 1.6, ease: 'csOut' }, () => 0)
  strokeIn(tl, outer, k, { duration: 1.8, ease: 'csOut' }, () => 0.3)
  strokeIn(tl, waves, k, { duration: 1.3, ease: 'csOut' }, (i) => 0.3 + i * 0.12)
  // the sun comes up out of the sea (the waterline clips it), its outline drawing as it rises
  strokeIn(tl, sun, k, { duration: 1.1, ease: 'csOut' }, () => 0.95)
  tl.fromTo(sun, { y: 21 }, { y: 0, duration: 1.4, ease: 'csOut' }, 0.85)
  // the rays are listed from the middle outwards in pairs: each pair leaves the sun together
  strokeIn(tl, rays, k, { duration: 0.7, ease: 'csOut' }, (i) => 1.5 + Math.ceil(i / 2) * 0.07)
  if (letters.length) tl.fromTo(letters, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.035, ease: 'csOut' }, 1.55)
  if (stars.length) tl.fromTo(stars, { scale: 0, rotation: -90, transformOrigin: '50% 50%' }, { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(2.2)', stagger: 0.12 }, 2.3)
  tl.add(() => void gsap.set([...ring, ...outer, ...waves, ...rays, ...sun], { clearProps: 'strokeDasharray,strokeDashoffset' }))
  return tl
}

/** CAVO and Sol: the thin capitals rise out of their baseline one by one while the script Sol writes itself in sun
 *  orange, a pen's width at a time. CAVO's mask leaves room above it, so the hero's drift can lift the letters freely. */
let penId = 0
const SVGNS = 'http://www.w3.org/2000/svg'
type Pen = SVGGraphicsElement & { _pen?: SVGRectElement }
function clipRect(svg: SVGSVGElement, x: number, y: number, w: number, h: number) {
  const cp = document.createElementNS(SVGNS, 'clipPath')
  const id = `pen${++penId}`
  cp.setAttribute('id', id)
  cp.setAttribute('clipPathUnits', 'userSpaceOnUse')
  const r = document.createElementNS(SVGNS, 'rect')
  for (const [a, v] of [['x', x], ['y', y], ['width', w], ['height', h]] as const) r.setAttribute(a, v.toFixed(1))
  cp.append(r)
  svg.prepend(cp)
  return { id, r }
}
export function writeWord(svg: Element, vars: gsap.TimelineVars = {}) {
  const s = svg as SVGSVGElement & { _cg?: SVGGElement }
  const tl = gsap.timeline(vars)
  const cs = [...s.querySelectorAll<SVGGraphicsElement>('.w-c')]
  const ss = [...s.querySelectorAll<Pen>('.w-s')]
  if (cs.length) {
    if (!s._cg) {
      // CAVO's letters go into one masked group: the mask ends at the baseline and leaves room above
      const g = document.createElementNS(SVGNS, 'g')
      cs[0].before(g)
      g.append(...cs)
      const b = g.getBBox()
      g.setAttribute('clip-path', `url(#${clipRect(s, b.x - 8, b.y - 90, b.width + 16, b.height + 91).id})`)
      s._cg = g
    }
    tl.fromTo(cs, { yPercent: 112 }, { yPercent: 0, duration: 1.2, ease: 'csOut', stagger: 0.1 }, 0)
  }
  let at = 0.4
  const durs = [0.36, 0.62, 0.3]
  ss.forEach((p, i) => {
    const b = p.getBBox()
    if (!p._pen) {
      const c = clipRect(s, b.x - 2, b.y - 2, b.width + 4, b.height + 4)
      p.setAttribute('clip-path', `url(#${c.id})`)
      p._pen = c.r
    }
    const d = durs[i] ?? 0.4
    tl.fromTo(p._pen, { attr: { width: 0 } }, { attr: { width: b.width + 4 }, duration: d, ease: i ? 'none' : 'power1.inOut' }, at)
    at += d * 0.9
  })
  return tl
}

/** Paragraphs: each line rises out of its own mask. */
export function lines(els: Element[] | NodeListOf<Element>, mode: Mode, delay = DELAY) {
  ;[...els].forEach((e: El, i) => {
    if (!e.textContent?.trim()) return
    if (!live(e, e._sp, 'lines')) e._sp = SplitText.create(e, { type: 'lines', linesClass: 'sl', mask: 'lines', aria: ariaFor(e) })
    if (!e._sp) return
    const l = e._sp.lines
    if (mode === 'initial') gsap.set(l, { yPercent: 110 })
    else if (mode === 'reveal') gsap.fromTo(l, { yPercent: 110 }, { yPercent: 0, duration: D.l, delay: delay + i * STAG, stagger: STAG, ease: 'csOut', overwrite: true })
    else gsap.to(l, { yPercent: -110, duration: D.s, delay, stagger: STAG / 2, ease: 'csIn', overwrite: true })
  })
}

/** Blocks: fade up. */
export function blocks(els: Element[] | NodeListOf<Element>, mode: Mode, delay = DELAY) {
  const a = [...els]
  if (!a.length) return
  const y = desk() ? '3.3vw' : '11vw'
  if (mode === 'initial') gsap.set(a, { opacity: 0, y })
  else if (mode === 'reveal') gsap.fromTo(a, { opacity: 0, y }, { opacity: 1, y: 0, duration: D.l, delay, stagger: STAG, ease: 'csOut', overwrite: true })
  else gsap.to(a, { opacity: 0, duration: D.s, delay, stagger: STAG / 2, ease: 'csIn', overwrite: true })
}

/** Hairlines: draw from the top (vertical) or the left (horizontal). */
export function rules(els: Element[] | NodeListOf<Element>, mode: Mode, delay = DELAY) {
  const a = [...els] as HTMLElement[]
  if (!a.length) return
  const from = (e: HTMLElement) => (e.offsetWidth > e.offsetHeight ? (RTL ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)') : 'inset(0% 0% 100% 0%)')
  if (mode === 'initial') a.forEach((e) => gsap.set(e, { clipPath: from(e) }))
  else if (mode === 'reveal') a.forEach((e, i) => gsap.fromTo(e, { clipPath: from(e) }, { clipPath: 'inset(0% 0% 0% 0%)', duration: D.l, delay: delay + i * STAG, ease: 'csOut', overwrite: true }))
  else gsap.to(a, { clipPath: 'inset(100% 0% 0% 0%)', duration: D.s, delay, ease: 'csIn', overwrite: true })
}

/** Pictures: a slanted curtain sweeps open while the picture settles from a zoom. */
export function slides(els: Element[] | NodeListOf<Element>, mode: Mode, delay = DELAY) {
  const a = [...els] as HTMLElement[]
  if (!a.length) return
  const inner = a.map((e) => e.querySelector('.img') ?? e.firstElementChild).filter(Boolean) as Element[]
  if (mode === 'initial') {
    gsap.set(a, { clipPath: poly([100, 0], [100, 0], [101, 100], [125, 100]) })
    gsap.set(inner, { scale: 1.5, xPercent: 25 * DIR })
  } else if (mode === 'reveal') {
    gsap.fromTo(a, { clipPath: poly([100, 0], [100, 0], [101, 100], [125, 100]) }, { clipPath: poly([0, 0], [100, 0], [100, 100], [0, 100]), duration: D.l, delay, ease: 'csInOut', overwrite: true })
    gsap.fromTo(inner, { scale: 1.5, xPercent: 25 * DIR }, { scale: 1, xPercent: 0, duration: D.l, delay, ease: 'csInOut', overwrite: true })
  } else {
    gsap.fromTo(a, { clipPath: poly([0, 0], [100, 0], [125, 100], [0, 100]) }, { clipPath: poly([0, 0], [0, 0], [0, 100], [0, 100]), duration: D.l, delay, ease: 'csInOut', overwrite: true })
    gsap.to(inner, { scale: 1.5, xPercent: -25 * DIR, duration: D.l, delay, ease: 'csInOut', overwrite: true })
  }
}

const KIND: Record<string, (e: Element[], m: Mode, d?: number) => void> = { h: chars, p: lines, c: blocks, l: rules, s: slides }

/** Headings that always get the letter reveal, plus anything marked data-r. */
const HEADINGS = '.bigt,.ptitle,.heroline h1,.chap h2,.hs-card h2,.hs-title,.big2 h3,.enq h2,.sl-name,.amen-t,.arw-t,.ctab h2,.lost h1,.post-t'

/** Everything in view animates on page leave. */
export function hideVisible(root: Element) {
  const vis = (e: Element) => {
    const r = e.getBoundingClientRect()
    return r.top < innerHeight && r.bottom > 0
  }
  chars([...root.querySelectorAll(HEADINGS + ',[data-r="h"]')].filter(vis), 'hide', 0)
  lines([...root.querySelectorAll('[data-r="p"]')].filter(vis), 'hide', 0)
  blocks([...root.querySelectorAll('[data-r="c"]')].filter(vis), 'hide', 0)
}

/* ---------- per page ---------- */
export function page(root: HTMLElement, lenis: Lenis | null) {
  const isDesk = desk()

  // the sideways chapters stand in their row first: their words are set in lines at the width they will have there
  for (const hs of root.querySelectorAll('[data-hscroll]')) hs.classList.add('hs--on')

  // 1. reveals, grouped by their nearest [data-r-w] so groups stagger together
  const groups = new Map<Element, Map<string, Element[]>>()
  const add = (e: Element, k: string) => {
    if (e.closest('.hs') && k !== 'p') return // horizontal chapters handle their own
    const w = e.closest('[data-r-w]') ?? e
    if (!groups.has(w)) groups.set(w, new Map())
    const g = groups.get(w)!
    if (!g.has(k)) g.set(k, [])
    g.get(k)!.push(e)
  }
  for (const e of root.querySelectorAll(HEADINGS)) if (!e.hasAttribute('data-r')) add(e, 'h')
  for (const e of root.querySelectorAll('[data-r]')) add(e, (e as HTMLElement).dataset.r!)
  for (const e of root.querySelectorAll('.ph.flat:not([data-r])')) add(e, 's')
  groups.forEach((g, w) => {
    const hs = w.closest('[data-hscroll]') as (Element & { _tw?: gsap.core.Tween }) | null
    g.forEach((list, k) => {
      const fn = KIND[k]
      if (!fn) return
      fn(list, 'initial')
      if (hs?._tw) whenSeen(w, hs._tw, 'left right', () => fn(list, 'reveal'))
      else ScrollTrigger.create({ trigger: w, start: 'top bottom-=8%', once: true, onEnter: () => fn(list, 'reveal') })
    })
  })

  // 2. parallax: pictures drift inside their frame; offset blocks float at their own pace
  for (const w of root.querySelectorAll('[data-px-w]')) {
    for (const img of w.querySelectorAll('.ph:not(.arch) .img')) {
      gsap.fromTo(img, { yPercent: -10, scale: 1.2 }, { yPercent: 10, scale: 1.2, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
    }
  }
  // (half as far on a phone, where the blocks sit in one column and must not run into each other)
  for (const e of root.querySelectorAll<HTMLElement>('[data-px="down"],[data-px="up"]')) {
    const s = (e.dataset.px === 'down' ? 1 : -1) * (isDesk ? 10 : 5)
    gsap.fromTo(e, { yPercent: -s }, { yPercent: s, ease: 'none', scrollTrigger: { trigger: e, start: 'top 125%', end: 'bottom -25%', scrub: 0.5 } })
  }

  // 2b. collage: each picture travels at its own speed past the pinned title (a little lighter on phones)
  for (const e of root.querySelectorAll<HTMLElement>('[data-speed]')) {
    const sp = parseFloat(e.dataset.speed!) * (isDesk ? 1 : 0.7)
    const host = e.closest('section') ?? e
    gsap.fromTo(e, { y: () => sp * innerHeight * 0.3 }, { y: () => -sp * innerHeight * 0.3, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } })
  }

  // 3. fixed chrome changes colour with the section underneath it
  theme(root)

  // 4. circle text: the words spread apart as the arch passes
  for (const t of root.querySelectorAll('[data-circle-text]')) {
    gsap.fromTo(t, { wordSpacing: '0vw' }, { wordSpacing: '3vw', ease: 'none', scrollTrigger: { trigger: t.closest('section') ?? t, start: 'top bottom', end: 'bottom top', scrub: true } })
  }

  // 5. home hero: the arch picture zooms and the wordmark drifts as you scroll away
  const hz = root.querySelector<HTMLElement>('[data-hzoom]')
  if (hz) {
    const pic = hz.querySelector('.heroframe') ?? hz.querySelector('.heroimg')
    const inner = hz.querySelectorAll('.heroimg .img, .heroimg .sky')
    // the wordmark's letters (CAVO's four, Sol's three) lift at their own pace; y is in the drawing's units, so the
    // drift scales with the wordmark (the reveal moves them by yPercent, so the two never fight)
    const chs = hz.querySelectorAll('.giant .w-c, .giant .w-s')
    const tl = gsap.timeline({ scrollTrigger: { trigger: hz, start: 'top top', end: 'bottom top', scrub: true } })
    if (pic) tl.fromTo(pic, { scale: 1 }, { scale: 1.12, transformOrigin: '50% 75%', ease: 'csIn' }, 0)
    if (inner.length) tl.fromTo(inner, { scale: 1 }, { scale: 1.35, transformOrigin: '50% 75%', ease: 'csIn' }, 0)
    chs.forEach((c, i) => tl.fromTo(c, { y: 0 }, { y: -(16 + (i % 3) * 11), ease: 'none', immediateRender: false }, 0))
    // the statement's sand arch rises over the hero while it holds still (Era's panel over the pinned hero). On a laptop the
    // headline comes into view last, so the hero first stands still for as long as the arch's margin (.archsec in more.css)
    const next = hz.nextElementSibling
    if (next?.classList.contains('archsec')) {
      const hold = () => parseFloat(getComputedStyle(next).marginTop) || 0
      ScrollTrigger.create({ trigger: hz, start: 'bottom bottom', end: () => '+=' + (hold() + innerHeight * (isDesk ? 0.85 : 0.6)), pin: true, pinSpacing: false, anticipatePin: 1 })
    }
  }

  // 6. sideways chapters, pinned while you scroll down (on a phone too: one card to a screen)
  for (const hs of root.querySelectorAll<HTMLElement & { _tw?: gsap.core.Tween }>('[data-hscroll]')) {
    const track = hs.querySelector<HTMLElement>('.hs-track')!
    const dist = () => track.scrollWidth - innerWidth
    const tw = gsap.to(track, {
      x: () => -DIR * dist(),
      ease: 'csHor',
      scrollTrigger: { trigger: hs, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.25, invalidateOnRefresh: true, anticipatePin: 1 },
    })
    hs._tw = tw
    const tl = hs.querySelectorAll('.hs-line')
    gsap.fromTo(tl, { xPercent: gsap.utils.wrap([0, 24 * DIR, 6 * DIR]) }, { xPercent: gsap.utils.wrap([10 * DIR, -4 * DIR, 34 * DIR]), ease: 'none', scrollTrigger: { trigger: hs, start: 'top top', end: () => '+=' + dist(), scrub: 0.25 } })
    for (const c of hs.querySelectorAll('.hs-card')) {
      const h = c.querySelectorAll('h2')
      const ph = c.querySelectorAll('.ph')
      chars(h, 'initial')
      slides(ph, 'initial')
      whenSeen(c, tw, 'left 85%', () => {
        slides(ph, 'reveal', 0)
        chars(h, 'reveal', 0.2)
      })
    }
  }

  // 7. route line draws itself, stops pop in order
  for (const r of root.querySelectorAll('.route')) {
    const p = r.querySelector<SVGPathElement>('path.coast')
    if (p) {
      const len = p.getTotalLength()
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.4, ease: 'csOut', scrollTrigger: { trigger: r, start: 'top 85%' } })
    }
    gsap.from(r.querySelectorAll('.stop'), { opacity: 0, y: 20, duration: D.m, ease: 'csOut', stagger: 0.15, delay: 0.5, scrollTrigger: { trigger: r, start: 'top 85%' } })
  }

  // 8. architecture window: two frames part, then the picture grows to full width
  for (const a of root.querySelectorAll<HTMLElement>('.arw')) {
    const l = a.querySelector('.arw-l'),
      r = a.querySelector('.arw-r'),
      pic = a.querySelector('.arw-pic'),
      t = a.querySelectorAll('.arw-t')
    const tl = gsap.timeline({ scrollTrigger: { trigger: a, start: 'top bottom', end: 'bottom bottom', scrub: true } })
    tl.fromTo(l, { xPercent: 0 }, { xPercent: -101 * DIR, ease: 'csInOut' }, 0)
      .fromTo(r, { xPercent: 0 }, { xPercent: 101 * DIR, ease: 'csInOut' }, 0)
      .fromTo(pic, { scale: 0.75, borderRadius: '50vw 50vw 0 0' }, { scale: 1, borderRadius: '0vw 0vw 0 0', ease: 'csInOut' }, 0)
    void t
  }

  // 9. pinned amenities: the list lights up item by item, the picture follows, then zooms away
  for (const am of root.querySelectorAll<HTMLElement>('.amen')) {
    const items = [...am.querySelectorAll<HTMLElement>('.amen-list li')]
    const caps = [...am.querySelectorAll<HTMLElement>('.amen-pic figcaption')]
    const ics = [...am.querySelectorAll<HTMLElement>('.amen-pic .amen-ic')]
    const n = items.length
    if (!n) continue
    const set = (k: number) => {
      items.forEach((it, j) => it.classList.toggle('on', j === k))
      caps.forEach((c, j) => c.classList.toggle('on', j === k))
      ics.forEach((c, j) => c.classList.toggle('on', j === k))
      const cnt = am.querySelector('.amen-n')
      if (cnt) cnt.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0')
    }
    set(0)
    // pinned while the list lights up item by item (on a phone too: if the section is taller than the screen it
    // holds once its foot reaches the bottom, so the list is in view and only the top of the picture is cut)
    {
      ScrollTrigger.create({
        trigger: am,
        start: () => (am.offsetHeight > innerHeight ? 'bottom bottom' : 'top top'),
        end: () => '+=' + n * (isDesk ? 0.6 : 0.5) * innerHeight,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (s) => set(Math.min(n - 1, Math.floor(s.progress * n))),
      })
      // a tap or click on an item travels to its place in the pinned run
      for (const it of items)
        it.addEventListener('click', () => {
          const k = items.indexOf(it)
          const st = ScrollTrigger.getAll().find((x) => x.trigger === am && x.pin)
          if (!st) return void set(k)
          const y = st.start + ((k + 0.5) / n) * (st.end - st.start)
          if (lenis) lenis.scrollTo(y, { duration: 1.2 })
          else scrollTo({ top: y, behavior: 'smooth' })
        })
    }
  }

  // 9b. the building picker rises floor by floor, from the parking up
  for (const hp of root.querySelectorAll<HTMLElement>('.bpk')) {
    const ws = [...hp.querySelectorAll<HTMLElement>('.bpk-w')].reverse()
    gsap.fromTo(ws, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'csOut', stagger: 0.07, scrollTrigger: { trigger: hp, start: 'top 85%', once: true } })
  }

  // 10. footer: the last section recedes into a window while the footer rises
  const foot = document.querySelector<HTMLElement>('footer')
  const clipT = document.querySelector<HTMLElement>('#enquire .enq-in')
  if (foot) {
    const inner = foot.querySelector('.f-in')
    const tl = gsap.timeline({ scrollTrigger: { trigger: foot, start: 'top bottom', end: 'top 20%', scrub: 0.5 } })
    // it shrinks as a whole into a rounded card, so nothing in the form is ever cut off
    if (clipT) tl.fromTo(clipT, { scale: 1, borderRadius: 0 }, { scale: isDesk ? 0.86 : 0.94, borderRadius: isDesk ? 28 : 18, transformOrigin: '50% 0%', ease: 'none' }, 0)
    if (inner) tl.fromTo(inner, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, ease: 'none' }, 0)
    const sd = document.getElementById('sdown')
    if (sd) gsap.fromTo(sd, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: foot, start: 'top bottom', end: 'top 60%', scrub: true } })
  }

  // 11. video plays only while on screen
  for (const v of root.querySelectorAll('video')) {
    ScrollTrigger.create({ trigger: v, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? v.play().catch(() => {}) : v.pause()) })
  }

  // 12. sliders, tips and pins are wired per page
  for (const s of root.querySelectorAll<HTMLElement>('[data-slider]')) slider(s)
  pins(root)
  accordions(root)
  linkHovers(root)

  // 13. branches hanging into the page
  cutouts(root)

  // 14. layers from the studio's other property sites: light through leaves, the arch that opens, chapters
  dapples(root)
  archOpen(root)
  chapters(root, lenis)
  glance(root)
  archWall(root)
  pack(root)
  wall(root, lenis)
  cutOpen(root)
  arches(root)
  turns(root, lenis)
  family(root)
  projectDoors(root)
}

/* ---------- project door: the mark draws itself; its scene clears and the picture rises inside the arch like
   water filling a window; then the arch grows into the screen with a sun-coloured rim on its edge while the
   name is pushed out to the sides; the facts rise last. Clip shapes are written in full at both ends (px). ---------- */
function projectDoors(root: HTMLElement) {
  for (const d of root.querySelectorAll<HTMLElement>('.pdr')) {
    const st = d.querySelector<HTMLElement>('.pdr-st'),
      mk = d.querySelector<SVGSVGElement>('.pdr-mk'),
      pic = d.querySelector<HTMLElement>('.pdr-pic'),
      rim = d.querySelector<HTMLElement>('.pdr-rim'),
      img = d.querySelector('.pdr-pic .img'),
      scene = mk?.querySelector(':scope > g[clip-path]') ?? null,
      n = d.querySelector('.pdr-n'),
      a = d.querySelector<HTMLElement>('.pdr-a'),
      b = d.querySelector<HTMLElement>('.pdr-b'),
      info = d.querySelector('.pdr-info')
    if (!st || !mk || !pic) continue
    // the two words of the name stand beside the arch, or on a phone above and below it: the style sheet decides
    const inRow = () => !!a?.parentElement && getComputedStyle(a.parentElement).flexDirection === 'row'
    // the mark's inner arch, in the stage's pixels (from its laid-out size: transforms don't count)
    const box = () => {
      const W = st.offsetWidth,
        H = st.offsetHeight,
        h = parseFloat(getComputedStyle(mk).height),
        u = h / 154,
        l = W / 2 - (h * (104 / 154)) / 2 + 6.2 * u,
        t = H / 2 - h / 2 + 6.2 * u
      return { W, H, l, t, w: 91.6 * u, h: 141.6 * u, R: 45.8 * u }
    }
    // one set of numbers drives both the picture's clip and the rim, so they can never drift apart. GSAP tweens the
    // numbers, not the clip-path string: the browser writes a clip-path back shorter than it was given, and GSAP then
    // pairs the numbers wrongly (the window held still and jumped).
    type Win = { t: number; r: number; b: number; l: number; R: number }
    const low = (): Win => { const k = box(); return { t: k.t + k.h, r: k.W - k.l - k.w, b: k.H - k.t - k.h, l: k.l, R: k.R } }
    const shut = (): Win => { const k = box(); return { t: k.t, r: k.W - k.l - k.w, b: k.H - k.t - k.h, l: k.l, R: k.R } }
    const dome = (): Win => { const k = box(); return { t: 0, r: 0, b: 0, l: 0, R: k.W / 2 } }
    const open = (): Win => ({ t: 0, r: 0, b: 0, l: 0, R: 0 })
    const v = (f: () => Win) => ({ t: () => f().t, r: () => f().r, b: () => f().b, l: () => f().l, R: () => f().R })
    const s: Win = low()
    let W = st.offsetWidth,
      H = st.offsetHeight
    const px = (n: number) => `${n.toFixed(1)}px`
    const apply = () => {
      pic.style.clipPath = `inset(${px(s.t)} ${px(s.r)} ${px(s.b)} ${px(s.l)} round ${px(s.R)} ${px(s.R)} 0px 0px)`
      if (rim) {
        rim.style.left = px(s.l)
        rim.style.top = px(s.t)
        rim.style.width = px(Math.max(0, W - s.l - s.r))
        rim.style.height = px(Math.max(0, H - s.t - s.b))
        rim.style.borderTopLeftRadius = rim.style.borderTopRightRadius = px(s.R)
      }
    }
    // the arch draws itself once it comes into view
    const draw = drawMark(mk, { paused: true })
    ScrollTrigger.create({ trigger: d, start: 'top 75%', once: true, onEnter: () => draw.play() })
    const tl = gsap.timeline({
      onUpdate: apply,
      scrollTrigger: {
        trigger: d,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        invalidateOnRefresh: true,
        onRefresh: () => {
          W = st.offsetWidth
          H = st.offsetHeight
          apply()
        },
      },
    })
    gsap.set(pic, { opacity: 1 })
    // 1. the drawn scene clears, the picture rises inside the arch from the waterline
    if (scene) tl.fromTo(scene, { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.07 }, 0.05)
    tl.fromTo(s, v(low), { ...v(shut), ease: 'csInOut', duration: 0.15 }, 0.08)
    // 2. the window grows to a dome as wide as the screen; a rim rides its edge, the mark's other lines fall away
    const E = 'csInOut',
      T0 = 0.26,
      DU = 0.38
    tl.fromTo(s, v(shut), { ...v(dome), ease: E, duration: DU, immediateRender: false }, T0)
    if (rim) tl.fromTo(rim, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.02 }, T0 - 0.02).to(rim, { opacity: 0, ease: 'none', duration: 0.12 }, T0 + DU)
    tl.fromTo(mk, { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.06 }, T0)
    if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, ease: E, duration: DU + 0.2 }, 0.08)
    if (n) tl.fromTo(n, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', duration: 0.08 }, T0)
    // the name is pushed out to the sides (above and below on a phone) in step with the window's edges
    const out = (side: 1 | -1) => ({
      x: () => (inRow() ? side * ((box().W - box().w) / 2 + 40) : 0),
      y: () => (inRow() ? 0 : side < 0 ? -box().t - 40 : box().H - box().t - box().h + 40),
      ease: E,
      duration: DU,
    })
    if (a) tl.fromTo(a, { x: 0, y: 0 }, out(-1), T0)
    if (b) tl.fromTo(b, { x: 0, y: 0 }, out(1), T0)
    // 3. the dome squares off to the whole picture; the facts rise
    tl.fromTo(s, v(dome), { ...v(open), ease: 'csOut', duration: 0.14, immediateRender: false }, T0 + DU)
    if (info) tl.fromTo(info, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.16 }, T0 + DU + 0.1)
    apply()
    tl.to({}, { duration: 0.08 })
  }
}

/* ---------- the family of marks: each arch draws itself, its sun rises and its scene appears, one after another ---------- */
function family(root: HTMLElement) {
  const ms = [...root.querySelectorAll<SVGSVGElement>('.fam .fam-m')]
  if (!ms.length) return
  const tls = ms.map((m) => drawMark(m, { paused: true }))
  ScrollTrigger.batch(ms, { start: 'top 88%', once: true, onEnter: (els) => els.forEach((e, i) => tls[ms.indexOf(e as SVGSVGElement)]?.delay(i * 0.12).play()) })
}

/* ---------- sun through leaves: the shadow drifts as the sun moves (scroll), the warm patch follows ---------- */
function dapples(root: HTMLElement) {
  for (const d of root.querySelectorAll<HTMLElement>('.dap')) {
    const host = d.parentElement ?? d
    const m = d.querySelector('.dap-m'),
      sun = d.querySelector('.dap-sun')
    const flip = d.classList.contains('dap--flip') ? -1 : 1
    const tl = gsap.timeline({ scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
    if (m) tl.fromTo(m, { xPercent: 6 * flip, yPercent: -8, rotate: -3 * flip }, { xPercent: -6 * flip, yPercent: 10, rotate: 3 * flip, ease: 'none' }, 0)
    if (sun) tl.fromTo(sun, { xPercent: 4 * flip, opacity: 0.6 }, { xPercent: -8 * flip, opacity: 1, ease: 'none' }, 0)
  }
}

/* ---------- the arch window opens onto the whole picture; the words part across it and turn to light ---------- */
function archOpen(root: HTMLElement) {
  for (const a of root.querySelectorAll<HTMLElement>('.aop')) {
    const pic = a.querySelector('.aop-pic'),
      img = a.querySelector('.aop-pic .img'),
      arch = a.querySelector('.aop-arch'),
      cap = a.querySelector('.aop-cap'),
      h = a.querySelector<HTMLElement>('.aop-w'),
      w = [...a.querySelectorAll<HTMLElement>('.aop-w>span')]
    const d = desk()
    // a narrow arch window in the sand, then a dome as wide as the screen, then the whole picture
    const closed = d ? 'inset(24% 41% 14% 41% round 50vw 50vw 0vw 0vw)' : 'inset(26% 24% 22% 24% round 50vw 50vw 0vw 0vw)'
    const tl = gsap.timeline({ scrollTrigger: { trigger: a, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
    tl.fromTo(pic, { clipPath: closed }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0vw 0vw)', ease: 'csInOut', duration: 0.72 }, 0.08)
      // explicit start: a plain .to() reads the shape back from the browser, which writes it shorter ("inset(0% round ...)"),
      // so GSAP paired the numbers wrongly and the dome turned into a rectangle growing from the top-left corner
      .fromTo(pic, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', ease: 'csOut', duration: 0.26, immediateRender: false }, 0.8)
    if (img) tl.fromTo(img, { scale: 1.32 }, { scale: 1, ease: 'csInOut', duration: 1 }, 0.08)
    if (arch) tl.fromTo(arch, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.5, ease: 'csIn', duration: 0.45 }, 0.08)
    // the words begin as one short line in ink, part to the edges and turn to light as the picture fills
    if (h && w.length) {
      const gap = () => parseFloat(getComputedStyle(h).fontSize) * 0.26
      const inRow = () => getComputedStyle(h).flexDirection === 'row'
      const startX = (i: number) => {
        const ws = w.map((s) => s.offsetWidth)
        const total = ws.reduce((x, y) => x + y, 0) + gap() * (w.length - 1)
        let x = (h.clientWidth - total) / 2
        // the words before this one on the line (after it, where the line runs right to left)
        ws.forEach((wj, j) => (RTL ? j > i : j < i) && (x += wj + gap()))
        return x - w[i].offsetLeft
      }
      w.forEach((s, i) => {
        const off = i - (w.length - 1) / 2
        // one under the other, on a phone, they only draw apart a little
        const from = { x: () => (inRow() ? startX(i) : 0), y: () => (inRow() ? 0 : -off * innerHeight * 0.025), color: '#1b140f' }
        tl.fromTo(s, from, { x: 0, y: 0, color: '#ffffff', ease: 'csInOut', duration: 0.82 }, 0.14)
      })
    }
    if (cap) tl.fromTo(cap, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.26 }, 0.84)
    tl.to({}, { duration: 0.12 })
  }
}

/* ---------- at a glance: the picture holds, an arch card rises from the ground, lines draw and figures count ---------- */
function glance(root: HTMLElement) {
  for (const g of root.querySelectorAll<HTMLElement>('.gla')) {
    const card = g.querySelector<HTMLElement>('.gla-card')
    if (!card) continue
    const img = g.querySelector('.gla-pic .img'),
      name = g.querySelector('.gla-name'),
      head = g.querySelector<HTMLElement>('.gla-head'),
      t = g.querySelector('.gla-t'),
      go = g.querySelector('.gla-go'),
      rows = [...g.querySelectorAll<HTMLElement>('.gla-r')]
    const tl = gsap.timeline({ scrollTrigger: { trigger: g, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
    // an upright window shows the whole building first and then comes a little nearer: at the end the card stands before it
    const upright = () => innerHeight > innerWidth && !!g.querySelector('.gla-pic source')
    if (img) tl.fromTo(img, { scale: () => (upright() ? 1 : 1.16) }, { scale: () => (upright() ? 1.06 : 1), ease: 'none', duration: 1 }, 0)
    if (name) tl.fromTo(name, { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: 'csOut', duration: 0.2 }, 0.02)
    tl.fromTo(card, { y: () => card.offsetHeight + 24 }, { y: 0, ease: 'csInOut', duration: 0.4 }, 0.1)
    // on most phones the card ends higher than the words on the picture: they leave before it reaches them
    if (head) {
      const covered = () => head.offsetTop + head.offsetHeight > card.offsetTop && head.offsetLeft < card.offsetLeft + card.offsetWidth && card.offsetLeft < head.offsetLeft + head.offsetWidth
      tl.fromTo(head, { autoAlpha: 1 }, { autoAlpha: () => (covered() ? 0 : 1), ease: 'none', duration: 0.07, immediateRender: false }, 0.25)
    }
    if (t) tl.fromTo(t, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.14 }, 0.3)
    rows.forEach((r, i) => {
      const at = 0.37 + i * 0.07
      const ln = r.querySelector('.gla-ln'),
        b = r.querySelector<HTMLElement>('b[data-gv]'),
        bits = r.querySelectorAll('dt,dd')
      if (ln) tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, ease: 'csInOut', duration: 0.12 }, at)
      tl.fromTo(bits, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.1 }, at + 0.02)
      if (b) {
        const n = Number(b.dataset.gv),
          dec = (b.dataset.gv!.split('.')[1] ?? '').length
        // the value writes the figure itself: a refresh (a turned phone, a window made smaller) renders without callbacks,
        // and a figure written by onUpdate then stayed at 0
        let now = n
        const o = {
          get v() { return now },
          set v(x: number) { now = x; b.textContent = x.toFixed(dec) },
        }
        tl.fromTo(o, { v: 0 }, { v: n, ease: 'csOut', duration: 0.16, immediateRender: false }, at + 0.02)
      }
    })
    if (go) tl.fromTo(go, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.1 }, 0.39 + rows.length * 0.07)
    tl.to({}, { duration: 0.12 })
  }
}

/* ---------- arch wall: each outline draws, then its picture rises to fill it; the arches drift at their own pace ---------- */
function archWall(root: HTMLElement) {
  for (const w of root.querySelectorAll<HTMLElement>('.awl')) {
    w.querySelectorAll<HTMLElement>('.awl-i').forEach((it, i) => {
      const path = it.querySelector('.awl-s path'),
        ph = it.querySelector('.awl-a .ph'),
        img = it.querySelector('.awl-a .img'),
        cap = it.querySelector('.cap')
      const tl = gsap.timeline({ scrollTrigger: { trigger: it, start: 'top 92%', end: 'top 38%', scrub: 0.6 } })
      if (path) tl.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'csInOut', duration: 0.5 }, 0)
      if (ph) tl.fromTo(ph, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'csInOut', duration: 0.55 }, 0.38)
      if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'csOut', duration: 0.62 }, 0.38)
      if (cap) tl.fromTo(cap, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.2 }, 0.8)
      const m = desk() ? 1 : 0.45
      gsap.fromTo(it, { y: (40 + (i % 3) * 30) * m }, { y: -(20 + ((i + 1) % 3) * 30) * m, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }
}

/* ---------- pack light: the things slide out from the middle to their places, then drift; the orange rolls in ---------- */
let offPack: (() => void) | null = null
function pack(root: HTMLElement) {
  offPack?.()
  offPack = null
  const s = root.querySelector<HTMLElement>('.pk')
  const st = s?.querySelector<HTMLElement>('.pk-st')
  if (!s || !st) return
  const items = [...s.querySelectorAll<HTMLElement>('.pk-i')]
  const pull = desk() ? 0.55 : 0.4
  // where each thing starts: part of the way back to the middle of the section
  const dx = (e: HTMLElement) => (st.clientWidth / 2 - (e.offsetLeft + e.offsetWidth / 2)) * pull
  const dy = (e: HTMLElement) => (st.clientHeight / 2 - (e.offsetTop + e.offsetHeight / 2)) * pull
  const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 75%', end: 'top 5%', scrub: 0.8, invalidateOnRefresh: true } })
  items.forEach((e, i) => {
    const m = e.querySelector('.pk-m'),
      p = e.querySelector('p')
    tl.fromTo(e, { x: () => dx(e), y: () => dy(e) }, { x: 0, y: 0, ease: 'csOut', duration: 0.8 }, 0)
    if (m) tl.fromTo(m, { rotate: i % 2 ? 26 : -26, scale: 0.72 }, { rotate: 0, scale: 1, ease: 'csOut', duration: 0.8 }, 0)
    if (p) tl.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', duration: 0.2 }, 0.72)
  })
  const o = s.querySelector<HTMLElement>('.pk-o')
  if (o) {
    // it really rolls: one full turn for each circumference travelled, in from the side the line runs towards
    const far = () => {
      const left = o.getBoundingClientRect().left - Number(gsap.getProperty(o, 'x'))
      return RTL ? -(left + o.offsetWidth * 2) : innerWidth - left + o.offsetWidth
    }
    tl.fromTo(o, { x: far, rotate: () => (far() / (Math.PI * o.offsetWidth)) * 360 }, { x: 0, rotate: 0, ease: 'csOut', duration: 0.9 }, 0.1)
  }
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return
  const movers = items.map((e, i) => {
    const img = e.querySelector('.pk-m img')
    const v = { duration: 1.4, ease: 'power3' }
    return { x: gsap.quickTo(img, 'x', v), y: gsap.quickTo(img, 'y', v), d: 14 + (i % 3) * 10 }
  })
  const mv = (ev: PointerEvent) => {
    const nx = ev.clientX / innerWidth - 0.5,
      ny = ev.clientY / innerHeight - 0.5
    for (const m of movers) {
      m.x(-nx * m.d)
      m.y(-ny * m.d)
    }
  }
  s.addEventListener('pointermove', mv, { passive: true })
  offPack = () => s.removeEventListener('pointermove', mv)
}

/* ---------- the wall: the boards go up one after the other, the title stands up behind them and the cat settles on top;
   then the wall passes as you scroll while the taxi drives along the kerb, its wheels turning by the distance covered ---------- */
let offWall: (() => void) | null = null
function wall(root: HTMLElement, lenis: Lenis | null) {
  offWall?.()
  offWall = null
  const s = root.querySelector<HTMLElement>('.wl'),
    row = s?.querySelector<HTMLElement>('.wl-row'),
    title = s?.querySelector<HTMLElement>('.wl-t'),
    car = s?.querySelector<HTMLElement>('.wl-car')
  if (!s || !row || !title || !car) return
  const boards = [...s.querySelectorAll<HTMLElement>('.wl-p')],
    wheels = [...s.querySelectorAll<HTMLElement>('.wl-wh')],
    cat = s.querySelector<HTMLElement>('.wl-cat')
  // how far the wall has to travel, and how much scrolling that takes
  const far = () => Math.max(0, row.offsetWidth - innerWidth)
  const measure = () => s.style.setProperty('--d', `${Math.round(far() * (desk() ? 0.8 : 0.72))}px`)
  measure()
  ScrollTrigger.addEventListener('refreshInit', measure)
  offWall = () => ScrollTrigger.removeEventListener('refreshInit', measure)

  const up = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 62%', end: 'top top', scrub: 0.8, invalidateOnRefresh: true } })
  up.fromTo(boards.slice(0, 5), { yPercent: 112 }, { yPercent: 0, ease: 'csOut', duration: 0.5, stagger: 0.09 }, 0)
  up.fromTo(title, { yPercent: 140 }, { yPercent: 0, ease: 'csOut', duration: 0.5 }, 0.36)
  if (cat) up.fromTo(cat, { autoAlpha: 0, y: () => -cat.offsetHeight * 0.5 }, { autoAlpha: 1, y: 0, ease: 'csOut', duration: 0.26 }, 0.7)

  const go = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: s, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
    onUpdate: () => {
      // in Arabic the wall passes the other way and the taxi is turned round by its own scale, so its x stays as it is
      const along = Number(gsap.getProperty(car, 'x')) - DIR * Number(gsap.getProperty(row, 'x'))
      // a tyre is 0.13 of the car's length across
      gsap.set(wheels, { rotate: (along / (Math.PI * car.offsetWidth * 0.13)) * 360 })
    },
  })
  go.fromTo(row, { x: 0 }, { x: () => -DIR * far(), duration: 1 }, 0)
  // the title moves so much slower than the wall that "slowly" is still there at the end
  const last = title.querySelector<HTMLElement>('em')
  const lead = () => (!last || !desk() ? 0 : RTL ? title.offsetWidth - last.offsetLeft - last.offsetWidth : -last.offsetLeft)
  go.fromTo(title, { x: 0 }, { x: lead, duration: 1 }, 0)
  // the taxi keeps you company as far as the warning, then leaves without you
  go.fromTo(car, { x: () => -car.offsetWidth * 1.1 }, { x: () => innerWidth * 0.05, duration: 0.16, ease: 'csOut' }, 0)
  go.to(car, { x: () => innerWidth * 0.16, duration: 0.38, ease: 'sine.in' }, 0.16)
  go.to(car, { x: () => innerWidth + car.offsetWidth * 0.1, duration: 0.2, ease: 'sine.in' }, 0.54)

  // the words and the link hang at the far end
  const end = s.querySelector<HTMLElement>('.wl-end')
  if (end) onFocus(end, s, lenis)
}

/* ---------- the building cut open: on a phone the drawing is wider than the screen, so it opens on the building
   and the street is there to swipe to on both sides ---------- */
function cutOpen(root: HTMLElement) {
  const view = root.querySelector<HTMLElement>('.cop-view'),
    pic = view?.querySelector<HTMLElement>('.cop-pic')
  if (view && pic && pic.offsetWidth > view.clientWidth) view.scrollLeft = pic.offsetWidth * 0.158
}

/* ---------- two old arches: the ground line draws, each building rises from it, then its doorway is traced ---------- */
function arches(root: HTMLElement) {
  for (const a of root.querySelectorAll<HTMLElement>('.acs')) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: a, start: 'top 65%', end: 'bottom 98%', scrub: 0.8 } })
    const g = a.querySelector('.acs-g')
    if (g) tl.fromTo(g, { scaleX: 0 }, { scaleX: 1, ease: 'csInOut', duration: 0.4 }, 0)
    a.querySelectorAll<HTMLElement>('.acs-f').forEach((f, i) => {
      const img = f.querySelector('img'),
        path = f.querySelector('path'),
        cap = f.querySelector('figcaption')
      if (img) tl.fromTo(img, { yPercent: 102 }, { yPercent: 0, ease: 'csOut', duration: 0.5 }, 0.12 + i * 0.12)
      if (path) tl.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1.02 }, { strokeDashoffset: 0, ease: 'csInOut', duration: 0.34 }, 0.6 + i * 0.08)
      if (cap) tl.fromTo(cap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', duration: 0.12 }, 0.6 + i * 0.08)
    })
  }
}

/* ---------- one arch, turned: a door stands on the ground line. Its arch tips over a corner and is a C, stands and is
   an A, somersaults and is a V, and the sun comes up as the O. The cloth goes up behind them, laid so that its own
   four turns lie exactly under the letters; it draws back, and the door they came from grows and opens. ---------- */
function turns(root: HTMLElement, lenis: Lenis | null) {
  const s = root.querySelector<HTMLElement>('.tn'),
    row = s?.querySelector<HTMLElement>('.tn-row'),
    win = s?.querySelector<HTMLElement>('.tn-win'),
    cloth = s?.querySelector<HTMLElement>('.tn-cloth'),
    door = s?.querySelector<HTMLElement>('.tn-door'),
    say = s?.querySelector<HTMLElement>('.tn-say')
  if (!s || !row || !win || !cloth || !door || !say) return
  const css = getComputedStyle(s),
    num = (name: string) => parseFloat(css.getPropertyValue(name))
  const part = (letter: string) => s.querySelector<HTMLElement>(`.tn-l--${letter} .tn-a`),
    caps = s.querySelectorAll('.tn-cap'),
    words = [...s.querySelectorAll<HTMLElement>('.tn-w')]
  const turn = () => row.offsetWidth / 4,
    ground = () => row.offsetTop + row.offsetHeight,
    H = () => win.offsetHeight

  // it arrives: the line is drawn, the door rises from it and the words with it
  const up = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 55%', end: 'top top', scrub: 0.6 } })
  up.fromTo(s.querySelector('.tn-g'), { scaleX: 0 }, { scaleX: 1, ease: 'csInOut', duration: 0.5 }, 0)
  up.fromTo(part('a'), { '--up': '101%' }, { '--up': '0%', ease: 'csOut', duration: 0.5 }, 0.3)
  up.fromTo(s.querySelectorAll('.tn-w > span'), { yPercent: 112 }, { yPercent: 0, ease: 'csOut', duration: 0.5, stagger: 0.1 }, 0.35)

  // the C rolls over its lower corner, so it always touches the ground; the V leaves it and turns in the air
  const c = { k: 0 },
    v = { k: 0 },
    cEl = part('c'),
    vEl = part('v')
  const place = () => {
    const t = turn(),
      a = (c.k * Math.PI) / 2
    gsap.set(cEl, { autoAlpha: c.k > 0 ? 1 : 0, x: (t / 2) * (1 + Math.cos(a) - Math.sin(a)), y: (-t / 2) * (Math.sin(a) + Math.cos(a) - 1), rotation: 90 * (1 - c.k) })
    gsap.set(vEl, { autoAlpha: v.k > 0 ? 1 : 0, x: -t * (1 - v.k), y: -4.4 * t * v.k * (1 - v.k), rotation: -180 * (1 - v.k) })
  }
  // the window the cloth is seen through: a strip on the ground line that grows into an arch
  const w = { k: 0 }
  const clip = () => {
    const side = Math.max(16, innerWidth * 0.04),
      r = win.offsetWidth / 2 - side,
      roof = desk() ? H() * 0.055 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 84,
      top = ground() + (roof - ground()) * w.k,
      foot = (H() - ground()) * (1 - w.k)
    win.style.clipPath = `inset(${top.toFixed(1)}px ${side.toFixed(1)}px ${foot.toFixed(1)}px ${side.toFixed(1)}px round ${r.toFixed(1)}px ${r.toFixed(1)}px 0px 0px)`
  }
  // the leaves swing in, and the words behind them are uncovered exactly as far as the gap between them
  const leaves = { a: 0 },
    lA = door.querySelector('.dr-l--a'),
    lB = door.querySelector('.dr-l--b')
  const swing = () => {
    const a = (leaves.a * Math.PI) / 180,
      // 190 is how far away the eye stands and 25 a leaf's width, both in the door's own hundredths (doors.css)
      rest = 50 - (50 * (1 - Math.cos(a)) * 190) / (190 + 25 * Math.sin(a))
    gsap.set(lA, { rotateY: leaves.a })
    gsap.set(lB, { rotateY: -leaves.a })
    say.style.clipPath = `inset(0 ${rest.toFixed(2)}%)`
  }
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: s, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
    onUpdate: () => {
      place()
      clip()
      swing()
    },
  })
  const wide = desk()
  tl.fromTo(row, { scale: () => num('--k'), x: () => turn() / 2 }, { scale: 1, x: 0, ease: 'sine.inOut', duration: 0.24 }, 0.07)
  if (wide) tl.to(words, { x: (i: number) => (i ? 1 : -1) * DIR * innerWidth * 0.6, ease: 'csIn', duration: 0.16 }, 0.06)
  else tl.to(words, { y: () => -words[0].offsetHeight * 2, autoAlpha: 0, ease: 'csIn', duration: 0.12, stagger: 0.02 }, 0.07)
  tl.to(s.querySelector('.tn-lb'), { autoAlpha: 0, duration: 0.05 }, 0.07)
  tl.fromTo(c, { k: 0 }, { k: 1, ease: 'power1.in', duration: 0.14 }, 0.11)
  tl.fromTo(v, { k: 0 }, { k: 1, ease: 'sine.inOut', duration: 0.16 }, 0.18)
  tl.fromTo(part('o')!.firstElementChild, { yPercent: 102 }, { yPercent: 0, ease: 'csOut', duration: 0.13 }, 0.31)
  ;[0.25, 0.29, 0.34, 0.41].forEach((at, i) => tl.fromTo(caps[i], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.03 }, at))
  tl.to(caps, { autoAlpha: 0, duration: 0.03 }, 0.5)
  tl.fromTo(w, { k: 0 }, { k: 1, ease: 'sine.inOut', duration: 0.17 }, 0.5)
  tl.set(row, { autoAlpha: 0 }, 0.67)
  tl.fromTo(cloth, { scale: 1 }, { scale: () => num('--z'), ease: 'sine.inOut', duration: 0.14 }, 0.66)
  // the same door, first at the size and place it has in the pattern
  tl.set(door, { autoAlpha: 1 }, 0.8)
  tl.fromTo(
    door,
    { scale: () => (turn() * num('--z')) / door.offsetWidth, x: () => (-turn() * num('--z')) / 2, y: () => ground() - turn() / 2 + (turn() * num('--z')) / 2 - H() },
    { scale: 1, x: 0, y: 0, ease: 'power2.inOut', duration: 0.12 },
    0.8,
  )
  tl.fromTo(leaves, { a: 0 }, { a: 84, ease: 'csInOut', duration: 0.08 }, 0.9)
  tl.set({}, {}, 1)
  gsap.set(door, { autoAlpha: 0 })
  place()
  clip()
  swing()

  onFocus(say, s, lenis)
}

/** Words that a pinned scene only shows at its end: tabbing to them brings that end into view. */
function onFocus(el: HTMLElement, s: HTMLElement, lenis: Lenis | null) {
  el.addEventListener('focusin', () => {
    const y = s.getBoundingClientRect().bottom + scrollY - innerHeight
    if (Math.abs(scrollY - y) < innerHeight * 0.2) return
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else scrollTo({ top: y })
  })
}

/* ---------- chapters: pinned; one chapter at a time, its line lights letter by letter, the bar fills ---------- */
function chapters(root: HTMLElement, lenis: Lenis | null) {
  for (const c of root.querySelectorAll<HTMLElement>('.chs')) {
    const items = [...c.querySelectorAll<HTMLElement>('.chs-i')]
    const pics = [...c.querySelectorAll<HTMLElement>('.chs-pic')]
    const btns = [...c.querySelectorAll<HTMLElement>('.chs-b')]
    const fills = btns.map((b) => b.querySelector('b'))
    const num = c.querySelector('.chs-n')
    const n = items.length
    if (!n) continue
    c.classList.add('chs--on')
    const R = ['I', 'II', 'III', 'IV', 'V', 'VI']
    const sets = items.map((it) => {
      const t = it.querySelector('.chs-t')!
      return bits(t, 'chc', { aria: ariaFor(t) })[BIT] as HTMLElement[]
    })
    let cur = -1
    const show = (k: number) => {
      if (k === cur) return
      cur = k
      items.forEach((it, j) => it.classList.toggle('on', j === k))
      pics.forEach((p, j) => p.classList.toggle('on', j === k))
      btns.forEach((b, j) => b.classList.toggle('on', j === k))
      if (num) num.textContent = `${R[k]} / ${R[n - 1]}`
    }
    const st = ScrollTrigger.create({
      trigger: c,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        const p = s.progress * n
        const k = Math.min(n - 1, Math.floor(p))
        const local = Math.min(1, p - k)
        show(k)
        fills.forEach((f, j) => f && gsap.set(f, { scaleX: j < k ? 1 : j === k ? local : 0 }))
        sets.forEach((chs, j) => {
          const lit = j < k ? chs.length : j > k ? 0 : Math.round(Math.min(1, local * 1.8 + 0.08) * chs.length)
          chs.forEach((ch, i) => ch.classList.toggle('lit', i < lit))
        })
      },
    })
    btns.forEach((b, j) =>
      b.addEventListener('click', () => {
        const y = st.start + ((j + 0.62) / n) * (st.end - st.start)
        if (lenis) lenis.scrollTo(y, { duration: 1.2 })
        else scrollTo({ top: y, behavior: 'smooth' })
      }),
    )
  }
}

/* ---------- branches: grow in from where they hang, travel a little faster than the page,
   lean away from the pointer and sway on their own clock while near the screen ---------- */
let offCut: (() => void) | null = null
function cutouts(root: HTMLElement) {
  offCut?.()
  offCut = null
  const cuts = [...root.querySelectorAll<HTMLElement>('.cut')]
  if (!cuts.length) return
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches
  const movers: { x: gsap.QuickToFunc; y: gsap.QuickToFunc; d: number }[] = []
  for (const c of cuts) {
    const d = parseFloat(c.dataset.cut || '1')
    const t = c.querySelector<HTMLElement>('.cut-t')
    if (!t) continue
    const travel = 110 * d * (desk() ? 1 : 0.5)
    ScrollTrigger.create({ trigger: c, start: 'top bottom', end: 'bottom top', toggleClass: { targets: c, className: 'near' } })
    gsap.fromTo(c, { y: travel * 0.6 }, { y: -travel, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
    const top = !!c.closest('.heroframe, .phero')
    gsap.fromTo(t, { opacity: 0, scale: 0.84 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'csOut', delay: top ? 0.7 : 0.1, scrollTrigger: { trigger: c, start: 'top 92%', once: true } })
    if (fine) movers.push({ x: gsap.quickTo(t, 'x', { duration: 1.8, ease: 'power3' }), y: gsap.quickTo(t, 'y', { duration: 1.8, ease: 'power3' }), d })
  }
  if (movers.length) {
    const mv = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5,
        ny = e.clientY / innerHeight - 0.5
      for (const m of movers) {
        m.x(-nx * 24 * m.d)
        m.y(-ny * 14 * m.d)
      }
    }
    addEventListener('pointermove', mv, { passive: true })
    offCut = () => removeEventListener('pointermove', mv)
  }
}

/* ---------- header, rail and scroll cue follow the section colour ---------- */
function theme(root: HTMLElement) {
  const chrome = [...document.querySelectorAll<HTMLElement>('[data-theme]')]
  const secs = [...root.querySelectorAll<HTMLElement>('[data-bg]'), ...document.querySelectorAll<HTMLElement>('#enquire[data-bg], footer[data-bg]')]
  for (const el of chrome) {
    const y = () => {
      const r = el.getBoundingClientRect()
      return r.top + Math.min(r.height, 80) / 2
    }
    const apply = (v: string) => (el.dataset.on = v)
    apply('light')
    for (const s of secs) {
      ScrollTrigger.create({
        trigger: s,
        // worked out after every pinned section has made its room, or the colours run early below a pin
        refreshPriority: -1,
        start: () => `top top+=${y()}`,
        end: () => `bottom top+=${y()}`,
        onEnter: () => apply(s.dataset.bg!),
        onEnterBack: () => apply(s.dataset.bg!),
      })
    }
  }
}

/* ---------- autoplay slider with progress, numbers and a curtain between slides ---------- */
function slider(root: HTMLElement) {
  const slides_ = [...root.querySelectorAll<HTMLElement>('[data-slide]')]
  const n = slides_.length
  if (n < 2) return
  const cur = root.querySelector('[data-s-cur]'),
    nxt = root.querySelector('[data-s-next]'),
    bar = root.querySelector<HTMLElement>('[data-s-bar]')
  let k = 0,
    busy = false,
    timer: ReturnType<typeof setInterval> | undefined
  const AUTO = 6
  // split every slide's text now, inside the page context, so it is cleaned up on leaving
  slides_.slice(1).forEach((sl) => {
    chars(sl.querySelectorAll('.sl-name'), 'initial')
    lines(sl.querySelectorAll('[data-sp]'), 'initial')
    blocks(sl.querySelectorAll('[data-sc]'), 'initial')
  })
  gsap.set(slides_, { display: 'none', position: 'absolute' })
  gsap.set(slides_[0], { display: '', position: 'relative' })
  const nums = () => {
    if (cur) cur.textContent = String(k + 1).padStart(2, '0')
    if (nxt) nxt.textContent = String(((k + 1) % n) + 1).padStart(2, '0')
    root.querySelectorAll('[data-s-dot]').forEach((d, j) => d.setAttribute('aria-current', String(j === k)))
  }
  const go = (to: number) => {
    if (busy || to === k) return
    busy = true
    const a = slides_[k],
      b = slides_[to]
    k = to
    nums()
    const q = (e: Element, s: string) => e.querySelectorAll(s)
    gsap
      .timeline({ onComplete: () => { busy = false } })
      .set(b, { display: '', position: 'relative', zIndex: 1 })
      .set(a, { position: 'absolute', zIndex: 0, top: 0, left: 0, right: 0 })
      .add(() => {
        chars(q(b, '.sl-name'), 'initial')
        lines(q(b, '[data-sp]'), 'initial')
        blocks(q(b, '[data-sc]'), 'initial')
        chars(q(a, '.sl-name'), 'hide', 0)
        lines(q(a, '[data-sp]'), 'hide', 0)
        blocks(q(a, '[data-sc]'), 'hide', 0)
        slides(q(a, '.ph'), 'hide', 0)
        slides(q(b, '.ph'), 'reveal', 0)
      })
      .to({}, { duration: D.m })
      .add(() => {
        chars(q(b, '.sl-name'), 'reveal', 0)
        lines(q(b, '[data-sp]'), 'reveal', 0)
        blocks(q(b, '[data-sc]'), 'reveal', D.s)
      })
      .to({}, { duration: D.l })
      .set(a, { display: 'none', zIndex: 'auto' })
  }
  const bump = () => {
    if (bar) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: AUTO, ease: 'none', transformOrigin: RTL ? 'right center' : 'left center' })
  }
  const stop = () => {
    clearInterval(timer)
    if (bar) {
      gsap.killTweensOf(bar)
      gsap.set(bar, { scaleX: 0 })
    }
  }
  const start = () => {
    stop()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    bump()
    timer = setInterval(() => {
      go((k + 1) % n)
      bump()
    }, AUTO * 1000)
  }
  nums()
  root.querySelector('[data-s-prev]')?.addEventListener('click', () => { go((k - 1 + n) % n); start() })
  root.querySelector('[data-s-nextb]')?.addEventListener('click', () => { go((k + 1) % n); start() })
  root.querySelectorAll<HTMLElement>('[data-s-dot]').forEach((d, j) => d.addEventListener('click', () => { go(j); start() }))
  // pause while the visitor is reading or focused inside
  root.addEventListener('pointerenter', stop)
  root.addEventListener('pointerleave', start)
  root.addEventListener('focusin', stop)
  ScrollTrigger.create({ trigger: root, start: 'top 80%', end: 'bottom 20%', onToggle: (s) => (s.isActive ? start() : stop()), onKill: stop } as ScrollTrigger.Vars)
}

/* ---------- picture pins: pulse, open a note that trails the pointer (desktop) or a sheet (phone) ---------- */
function pins(root: HTMLElement) {
  const tip = document.getElementById('ftip')
  const sheet = document.getElementById('psheet')
  const ps = [...root.querySelectorAll<HTMLElement>('.ppin')]
  if (!ps.length) return
  for (const p of ps) {
    const rings = p.querySelectorAll('.pulse')
    gsap.fromTo(rings, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.4, duration: D.l * 1.4, ease: 'csIn', stagger: 0.35, repeat: -1 })
  }
  if (!tip || !sheet) return
  const fill = (el: HTMLElement, p: HTMLElement) => {
    el.querySelector('h4')!.textContent = p.dataset.t ?? ''
    el.querySelector('p')!.textContent = p.dataset.d ?? ''
  }
  if (desk() && matchMedia('(pointer:fine)').matches) {
    const xTo = gsap.quickTo(tip, 'x', { duration: D.l * 2, ease: 'power3' }),
      yTo = gsap.quickTo(tip, 'y', { duration: D.l * 2, ease: 'power3' })
    const edge = (x: number, y: number) => {
      const r = tip.getBoundingClientRect()
      tip.classList.toggle('left', x + r.width + 40 > innerWidth)
      tip.classList.toggle('top', y + r.height > innerHeight)
    }
    const move = (e: PointerEvent) => {
      xTo(e.clientX)
      yTo(e.clientY)
      edge(e.clientX, e.clientY)
    }
    for (const p of ps) {
      p.addEventListener('pointerenter', (e) => {
        fill(tip, p)
        gsap.set(tip, { x: e.clientX, y: e.clientY })
        edge(e.clientX, e.clientY)
        tip.classList.add('on')
        addEventListener('pointermove', move)
      })
      p.addEventListener('pointerleave', () => {
        tip.classList.remove('on')
        removeEventListener('pointermove', move)
      })
    }
  }
  // keyboard: the note sits beside the focused pin
  for (const p of ps) {
    p.addEventListener('focus', () => {
      if (!desk()) return
      const r = p.getBoundingClientRect()
      fill(tip, p)
      gsap.set(tip, { x: r.right, y: r.top + r.height / 2 })
      tip.classList.add('on')
    })
    p.addEventListener('blur', () => tip.classList.remove('on'))
  }
  for (const p of ps)
    p.addEventListener('click', () => {
      if (desk() && matchMedia('(pointer:fine)').matches) return
      fill(sheet, p)
      sheet.hidden = false
      offBack = onBack(closeSheet)
      gsap.fromTo(sheet.querySelector('.ps-card'), { yPercent: 125 }, { yPercent: 0, duration: D.l, ease: 'csOut' })
      gsap.fromTo(sheet.querySelector('.ps-over'), { opacity: 0 }, { opacity: 1, duration: D.l, ease: 'csOut' })
      sheet.querySelector<HTMLElement>('button')?.focus()
    })
}

let offBack = () => {}
export function closeSheet() {
  const sheet = document.getElementById('psheet')
  if (!sheet || sheet.hidden) return
  offBack()
  gsap.to(sheet.querySelector('.ps-card'), { yPercent: 125, duration: D.m, ease: 'csIn', onComplete: () => { sheet.hidden = true } })
  gsap.to(sheet.querySelector('.ps-over'), { opacity: 0, duration: D.m, ease: 'csIn' })
}

/* ---------- questions open with a measured height and their answer rises line by line ---------- */
function accordions(root: HTMLElement) {
  for (const d of root.querySelectorAll<HTMLDetailsElement>('.faq details, .res details')) {
    const sum = d.querySelector('summary')!
    const body = d.querySelector<HTMLElement>('.a, .body')
    if (!body) continue
    lines(body.querySelectorAll('p'), 'initial')
    sum.addEventListener('click', (e) => {
      e.preventDefault()
      const open = !d.open
      // close any sibling that is open
      if (open) for (const o of d.parentElement!.querySelectorAll<HTMLDetailsElement>('details[open]')) if (o !== d) shut(o)
      if (open) {
        d.open = true
        gsap.fromTo(body, { height: 0, overflow: 'hidden' }, { height: 'auto', duration: D.l, ease: 'csOut', clearProps: 'height,overflow', onComplete: () => ScrollTrigger.refresh() })
        lines(body.querySelectorAll('p'), 'reveal', 0.1)
      } else shut(d)
    })
  }
  function shut(d: HTMLDetailsElement) {
    const body = d.querySelector<HTMLElement>('.a, .body')!
    gsap.fromTo(body, { height: body.offsetHeight, overflow: 'hidden' }, { height: 0, duration: D.m, ease: 'csOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'height,overflow' }); ScrollTrigger.refresh() } })
  }
}

/* ---------- text links: letters turn away and back while the underline retracts ---------- */
function linkHovers(root: ParentNode) {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return
  for (const a of root.querySelectorAll<HTMLElement & { _sp?: SplitText }>('.lnk .lt, [data-roll] .lt')) {
    const host = a.closest<HTMLElement>('.lnk, [data-roll]')!
    if ((a as HTMLElement & { _lh?: boolean })._lh && live(a, a._sp, BIT)) continue
    // words too, so a link that runs onto a second line never breaks in the middle of a word
    a._sp = SplitText.create(a, RTL ? { ...WORDS, type: 'words', wordsClass: 'lc' } : { type: 'words,chars', charsClass: 'lc' })
    ;(a as HTMLElement & { _lh?: boolean })._lh = true
    const ch = a._sp[BIT]
    host.addEventListener('pointerenter', () => {
      gsap
        .timeline({ overwrite: true })
        .to(ch, { opacity: 0, x: `${0.3 * DIR}em`, yPercent: -25, rotateY: -90, duration: D.s, ease: 'csIn', stagger: STAG / 4 })
        .fromTo(ch, { opacity: 0, x: `${-0.3 * DIR}em`, yPercent: 25, rotateY: 90 }, { opacity: 1, x: 0, yPercent: 0, rotateY: 0, duration: D.m, ease: 'csOut', stagger: STAG / 4 }, D.s * 0.6)
    })
  }
}

/* ---------- once: rotating badge, scroll rail, magnetic buttons ---------- */
export function once(lenis: Lenis | null) {
  const offs: (() => void)[] = []

  // badge turns slowly; scrolling speeds it up and sets its direction. The footer seal's lettering turns with it,
  // at half the pace (an inner group of the drawing, so it turns about the drawing's centre)
  const ring = document.querySelectorAll<HTMLElement>('.badge-ring')
  const turns = document.querySelectorAll<SVGGElement>('footer .sl-turn')
  if (turns.length) gsap.set(turns, { svgOrigin: '0 0' })
  if (ring.length) {
    const sp = { v: 24 }
    let dir = 1,
      rot = 0,
      t: ReturnType<typeof setTimeout>
    const tick = (_: number, dt: number) => {
      rot += sp.v * (Math.min(dt, 100) / 1000)
      gsap.set(ring, { rotation: rot })
      if (turns.length) gsap.set(turns, { rotation: rot * 0.5 })
    }
    gsap.ticker.add(tick)
    offs.push(() => gsap.ticker.remove(tick))
    lenis?.on('scroll', ({ velocity }: { velocity: number }) => {
      if (velocity) dir = velocity > 0 ? 1 : -1
      gsap.to(sp, { v: dir * (24 + 8 * Math.abs(velocity)), duration: 0.3, ease: 'csOut', overwrite: true })
      clearTimeout(t)
      t = setTimeout(() => gsap.to(sp, { v: 24 * dir, duration: D.l, ease: 'csOut' }), 100)
    })
  }

  // the lift: the rail is its shaft, every section of the page is a floor (roof at the top, ground at the foot)
  // and the arch cabin rides between them; drag it or click the shaft to travel, or call it a floor at a time
  const rail = document.getElementById('rail')
  if (rail && lenis) {
    const lab = rail.querySelector<HTMLElement>('.rail-n b')!
    const shaft = rail.querySelector<HTMLElement>('.rail-fl')!
    const cue = document.getElementById('sdown')
    const pocket = document.getElementById('liftm')
    const root = document.documentElement
    const roof = rail.dataset.roof || 'R'
    const ground = rail.dataset.ground || 'G'
    let floors: number[] = [0]
    let marks: HTMLElement[] = []
    let at = -1
    let dir = 0
    let liveT: ReturnType<typeof setTimeout> | undefined
    const max = () => Math.max(0, root.scrollHeight - innerHeight)
    const name = (i: number) => (i <= 0 ? roof : i >= floors.length - 1 ? ground : String(floors.length - 1 - i))
    // where each floor starts: the top of every coloured section, the enquiry band and the footer
    const plan = () => {
      const m = max()
      const tops = [...document.querySelectorAll<HTMLElement>('#main [data-bg], #enquire[data-bg], footer[data-bg]')]
        .map((el) => {
          const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el
          return Math.min(m, Math.max(0, box.getBoundingClientRect().top + scrollY))
        })
        .sort((a, b) => a - b)
      floors = [0]
      for (const y of tops) if (y - floors[floors.length - 1] > innerHeight * 0.6) floors.push(y)
      if (m > innerHeight * 0.6 && m - floors[floors.length - 1] > 4) {
        if (m - floors[floors.length - 1] > innerHeight * 0.6) floors.push(m)
        else floors[floors.length - 1] = m
      }
      shaft.textContent = ''
      marks = floors.map((y) => {
        const i = document.createElement('i')
        i.style.top = `${m ? (y / m) * 100 : 0}%`
        shaft.append(i)
        return i
      })
      at = -1
      upd(false)
    }
    const upd = (moving = true) => {
      const m = max()
      const p = m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0
      rail.style.setProperty('--p', String(p))
      let f = 0
      for (let i = 0; i < floors.length; i++) if (floors[i] <= scrollY + innerHeight * 0.4) f = i
      if (m > 0 && scrollY >= m - 2) f = floors.length - 1
      if (f !== at) {
        marks[at]?.classList.remove('on')
        marks[f]?.classList.add('on')
        at = f
        const n = name(f)
        lab.textContent = n
        const pb = pocket?.querySelector('b')
        if (pb) pb.textContent = n
      }
      const up = cue?.querySelector<HTMLButtonElement>('[data-lift=up]')
      const down = cue?.querySelector<HTMLButtonElement>('[data-lift=down]')
      if (up) up.disabled = scrollY < 4
      if (down) down.disabled = scrollY > m - 4
      if (!moving) return
      // the doors close and the floor shows while the page moves, then the doors open on the floor it stopped at
      rail.classList.add('live')
      clearTimeout(liveT)
      liveT = setTimeout(() => {
        rail.classList.remove('live')
        dir = 0
        delete root.dataset.lift
      }, 700)
    }
    lenis.on('scroll', ({ velocity }: { velocity: number }) => {
      const d = velocity > 0.02 ? 1 : velocity < -0.02 ? -1 : dir
      if (d !== dir) {
        dir = d
        if (d) root.dataset.lift = d > 0 ? 'down' : 'up'
      }
      upd()
      // the pocket lift (phones) shows on the way back up, once there is somewhere to go back to
      if (pocket) pocket.classList.toggle('on', dir < 0 && scrollY > innerHeight * 1.5)
    })
    addEventListener('resize', () => upd(false))
    ScrollTrigger.addEventListener('refresh', plan)
    offs.push(() => ScrollTrigger.removeEventListener('refresh', plan))
    plan()
    const thumb = rail.querySelector<HTMLElement>('.rail-t')!
    let drag = false
    const to = (y: number, dur: number) => {
      const r = rail.getBoundingClientRect()
      const p = Math.max(0, Math.min(1, (y - r.top) / r.height))
      lenis.scrollTo(p * max(), { duration: dur })
    }
    thumb.addEventListener('pointerdown', (e) => {
      drag = true
      thumb.setPointerCapture(e.pointerId)
      root.classList.add('grabbing')
    })
    thumb.addEventListener('pointermove', (e) => drag && to(e.clientY, 1.6))
    thumb.addEventListener('pointerup', () => {
      drag = false
      root.classList.remove('grabbing')
    })
    rail.querySelector('.rail-hit')?.addEventListener('click', (e) => to((e as MouseEvent).clientY, 2.4))
    // call buttons: one floor up, one floor down
    cue?.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-lift]')
      if (!b) return
      const y =
        b.dataset.lift === 'up'
          ? [...floors].reverse().find((v) => v < scrollY - 8) ?? 0
          : floors.find((v) => v > scrollY + 8) ?? max()
      lenis.scrollTo(y, { duration: 1.5 })
    })
    pocket?.addEventListener('click', () => {
      pocket.classList.add('go')
      lenis.scrollTo(0, { duration: 1.6, onComplete: () => pocket.classList.remove('go', 'on') })
    })
  }

  // menu links roll letter by letter into an italic copy, as on Era
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    for (const ml of document.querySelectorAll<HTMLElement>('.menu nav .ml')) {
      const a = ml.querySelector<HTMLElement>('.r1'),
        b = ml.querySelector<HTMLElement>('.r2')
      if (!a || !b || ml.dataset.rolled) continue
      ml.dataset.rolled = '1'
      const c1 = SplitText.create(a, { ...WORDS, type: BIT, [`${BIT}Class`]: 'rc1' })[BIT]
      const c2 = SplitText.create(b, { ...WORDS, type: BIT, [`${BIT}Class`]: 'rc2' })[BIT]
      gsap.set(c2, { yPercent: 115 })
      b.style.visibility = 'visible'
      const host = ml.closest('a')!
      const go = (on: boolean) => {
        const v = { duration: D.s + 0.1, ease: 'csInOut', stagger: 0.022, overwrite: true }
        gsap.to(c1, { yPercent: on ? -115 : 0, ...v })
        gsap.to(c2, { yPercent: on ? 0 : 115, ...v })
      }
      host.addEventListener('pointerenter', () => go(true))
      host.addEventListener('pointerleave', () => go(false))
      host.addEventListener('focus', () => go(true))
      host.addEventListener('blur', () => go(false))
    }
  }

  // magnetic buttons: follow the pointer, spring back
  if (desk() && matchMedia('(pointer:fine)').matches) {
    for (const m of document.querySelectorAll<HTMLElement>('[data-mag]')) magnet(m)
  }
  return () => offs.forEach((f) => f())
}

export function magnet(m: HTMLElement) {
  if ((m as HTMLElement & { _mag?: boolean })._mag) return
  ;(m as HTMLElement & { _mag?: boolean })._mag = true
  const inner = m.querySelectorAll('span, i')
  m.addEventListener('pointermove', (e) => {
    const r = m.getBoundingClientRect()
    const s = Number(m.dataset.mag) || 22
    const x = ((e.clientX - r.left) / r.width - 0.5) * (s / 16),
      y = ((e.clientY - r.top) / r.height - 0.5) * (s / 16)
    gsap.to(m, { x: x + 'em', y: y + 'em', duration: 1.6, ease: 'power4.out' })
    gsap.to(inner, { x: x * 0.6 + 'em', y: y * 0.6 + 'em', duration: 2, ease: 'power4.out' })
  })
  m.addEventListener('pointerleave', () => {
    gsap.to(m, { x: 0, y: 0, duration: 1.6, ease: 'elastic.out(1,0.3)' })
    gsap.to(inner, { x: 0, y: 0, duration: 1.6, ease: 'elastic.out(1,0.3)' })
  })
}
