// The screens and controls of the 3D tour: the door between rooms, the plate with the room's name, the row of doors,
// the plan and the notes. It holds no viewer of its own. viewer.ts calls mount(root, cfg) once, then room(id),
// spots(list), place(id, x, y, show) and yaw(rad), and wraps every change of room in wipe(swap, id). The layer calls
// cfg.go(id) when the visitor picks a room.
// swap() returns a promise and must reject when the room's picture fails: the wall then offers "Try again" and "Go back".
// A picture that is slow gets a quiet line and a way back after cfg.slow (8 s), and counts as failed after cfg.patience (30 s);
// if it still arrives while that screen is up, the door opens by itself. The viewer must drop a picture that arrives for a
// room the visitor has already left (count the calls of swap and show only the newest).
// Every word comes in through cfg.words (Tour.tsx), so that the page can be in any language.
import { onBack } from '@/lib/onBack'
import { opener, returnTo } from '@/lib/opener'
import { drawParking } from './parking'

export const createLayer = () => {
  let root, cfg, cur = '', lastYaw = 0, wall, hole, rim, feet, say, plate, thing, note, noteFor = '', tieEl, plan, veil, cone, busy = false
  let park = null, parkVeil = null, parkFrom = null, parkNo = '', parkWay = 'in'
  let walks = 0, turn = 0, nudge = null, nbox = null, nudged = false, shown = null
  let offBack = () => {} // Back on an Android phone closes the plan or the parking card (onBack)
  const pos = new Map(), off = new Map(), over = new Set(), FAR = 240
  const T = (k) => cfg.words[k]
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild }
  const lab = (parts) => parts.map((p) => '<span>' + p + '</span>').join('<i></i>')
  const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const wide = () => matchMedia('(min-width: 900px) and (min-height: 560px)').matches
  const X = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg>'

  // A room in the row: a line door (one line, a dot at each foot) with the room's picture inside.
  // A room without a picture yet shows a shut door.
  const win = (r) => '<span class="cs-win">' + (r.thumb ? '<img src="' + r.thumb + '" alt="" draggable="false">' : '<i></i>') +
    '<svg viewBox="0 0 48 66" aria-hidden="true"><path d="M.6 63V24A23.4 23.4 0 0 1 47.4 24V63"/><circle cx=".6" cy="63" r="2.3"/><circle cx="47.4" cy="63" r="2.3"/></svg></span>'

  // A home's own front door in its three colours: the window, the frame, and the one line with a dot at each foot.
  const homeDoor = (h) => '<svg viewBox="0 0 100 150" aria-hidden="true"><path fill="' + h.win + '" d="M24 150V50A26 26 0 0 1 76 50V150Z"/>' +
    '<path fill="' + h.frame + '" d="M0 150V50A50 50 0 0 1 100 50V150H75V50A25 25 0 0 0 25 50V150Z"/>' +
    '<path fill="none" stroke="' + h.line + '" stroke-width="3.2" d="M12.5 139.5V50A37.5 37.5 0 0 1 87.5 50V139.5"/>' +
    '<circle fill="' + h.line + '" cx="12.5" cy="139.5" r="5.6"/><circle fill="' + h.line + '" cx="87.5" cy="139.5" r="5.6"/></svg>'

  // A door outline for a foot at (cx, by): width w, height h, half-circle top. Left open at the foot unless closed.
  const arch = (cx, by, w, h, closed) => {
    const r = w / 2, ty = by - h + r
    return 'M' + (cx - r) + ' ' + by + 'V' + ty + 'A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + ty + 'V' + by + (closed ? 'Z' : '')
  }
  // Where the door stands while the wall is shut: upper middle of the view, with the words under it.
  // If the words do not fit there, a wide view puts them beside the door and a narrow one gets a smaller door.
  // Worked out once for each size of view and set of words, so the door does not jump while it moves.
  let geo = null, geoKey = ''
  const held = () => {
    const W = root.clientWidth, H = root.clientHeight, key = W + ' ' + H + ' ' + say.childElementCount + ' ' + say.textContent.length
    if (key === geoKey) return geo
    wall.classList.remove('side'); say.style.left = '0'; say.style.width = say.style.maxWidth = ''
    const S = say.offsetHeight
    let w = Math.min(W * 0.56, H * 0.3, 310), top = Math.max(H * 0.13, 92), cx = W / 2, side = false, col = 0
    if (top + w * 1.5 + 44 + S > H) {
      if (W >= 560 && W > H * 1.2) {
        side = true; w = Math.min((H - 96) / 1.5, 310, W * (W < 640 ? 0.22 : 0.26)); top = (H - w * 1.5) / 2 + 6
        // the words take the width they need, so that door and words stand in the middle together
        wall.classList.add('side'); say.style.width = 'max-content'; say.style.maxWidth = (col = Math.min(440, W - w * 1.42 - 128)) + 'px'
        cx = Math.max((W - w - 104 - say.getBoundingClientRect().width) / 2 + w / 2, w * 0.92 + 14)
      } else { top = H < 500 ? 40 : Math.max(H * 0.1, 64); w = Math.max((H - top - 44 - S) / 1.5, 72) }
    } else top += Math.max(0, (H - top * 2 - w * 1.5 - 30 - S) / 2)
    geoKey = key
    return (geo = { W, H, cx, by: top + w * 1.5, w, h: w * 1.5, side, col })
  }
  // Draws the wall for k from 0 (door as wide as the whole view, so no wall shows) to 1 (door at rest).
  const draw = (k) => {
    const g = held(), big = Math.hypot(g.W, g.H) * 2.6
    const w = g.w * Math.pow(big / g.w, 1 - k), h = w * 1.5, by = g.by - g.h / 2 + h / 2
    hole.setAttribute('d', 'M0 0H' + g.W + 'V' + g.H + 'H0Z' + arch(g.cx, by, w, h, true))
    rim.setAttribute('d', arch(g.cx, by, w + 20, h + 10))
    feet[0].setAttribute('cx', g.cx - w / 2 - 10); feet[1].setAttribute('cx', g.cx + w / 2 + 10)
    feet[0].setAttribute('cy', by); feet[1].setAttribute('cy', by)
    wall.classList.toggle('side', g.side)
    say.style.left = g.side ? g.cx + g.w / 2 + 104 + 'px' : '0'; say.style.width = g.side ? 'max-content' : ''; say.style.maxWidth = g.side ? g.col + 'px' : ''
    say.style.top = (g.side ? Math.max(10, (g.H - say.offsetHeight) / 2) : g.by + 30) + 'px'
    plate.style.left = g.cx + g.w / 2 + 18 + 'px'; plate.style.top = g.by - g.h * 0.6 + 'px'
    const a = cfg.home.thingAt || [0, 0, 1]
    thing.style.width = g.w * a[2] + 'px'; thing.style.left = g.cx + g.w * a[0] + 'px'; thing.style.top = g.by - g.h + g.w * a[1] + 'px'
  }
  const ease = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (1 - t) * (1 - t) * (1 - t) * (1 - t))
  const run = (from, to, ms) => new Promise((done) => {
    if (rm()) { draw(to); return done() }
    const t0 = performance.now()
    const step = (t) => { const p = Math.min(1, (t - t0) / ms); draw(from + (to - from) * ease(p)); if (p < 1) requestAnimationFrame(step); else done() }
    requestAnimationFrame(step)
  })
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const hush = (on) => { for (const n of root.children) if (n !== wall) n.inert = on }
  const name = (r) => r.name[0] + '<em>' + r.name[1] + '</em>'
  const find = (id) => cfg.rooms.find((r) => r.id === id)
  // The plan a view stands on: the home's own (it has no id), or a floor of the building.
  const home = () => cfg.floors.find((f) => !f.id)
  const floorOf = (r) => (r && r.on && cfg.floors.find((f) => f.id === r.on)) || home()
  // The small label of a room: the home it belongs to, or the room's own `lab` (the lobby is not in the home).
  const where = (r, brief) => lab(r.lab || [cfg.project, T('no')].concat(brief ? [] : [cfg.home.floor]))
  // The website's button: an ink bar with a door at its end.
  const book = (cls) => (cfg.book ? '<a class="cs-ab ' + cls + '" href="' + cfg.book.href + '"><span>' + cfg.book.text + '</span><i class="cs-d"></i></a>' : '')
  // A small label too long for its line breaks before its last part, and the dot at the break is left out.
  const fit = () => { for (const p of root.querySelectorAll('.cs-lab')) { p.classList.remove('cs-two'); if (p.scrollWidth > p.clientWidth + 1) p.classList.add('cs-two') } }
  // After the wall opens, the keyboard is back on the room the visitor is in.
  const refocus = () => { const a = document.activeElement; if (!a || a === document.body) { const b = root.querySelector('.cs-doors [aria-current]'); if (b) b.focus({ preventScroll: true }) } }
  // The row of rooms. Every door fits when it can. When there are more rooms than fit, the row scrolls and the doors are
  // sized so that the last one in view is cut in half: a clear sign that there are more.
  function rowfit() {
    const row = root.querySelector('.cs-doors'), n = cfg.rooms.length, dots = row.querySelectorAll('.cs-next').length * 17, cs = getComputedStyle(row), px = (k) => parseFloat(cs.getPropertyValue(k)) || 0, start = 'padding-inline-start', end = 'padding-inline-end'
    row.classList.remove('cs-tight', 'cs-more'); row.style.removeProperty('--dw'); row.style.removeProperty('--dg')
    const pl = px(start), g0 = px('--dgap') || 10
    if (wide()) {
      // wide screens: doors keep their size; first the small names leave the row (each shows over its door on hover),
      // then the doors get narrower, so that all of them stay in view, and only then the row scrolls
      const room = row.clientWidth - pl - px(end), need = (g) => { let t = (n - 1) * g + dots; for (const li of row.children) t += li.offsetWidth; return t }
      if (need(10) <= room + 0.5) return
      row.classList.add('cs-tight'); if (need(g0) <= room + 0.5) return
      const slim = (room - dots - (n - 1) * 5) / n
      if (slim >= 28) { row.style.setProperty('--dw', Math.min(slim, 44).toFixed(2) + 'px'); return row.style.setProperty('--dg', '5px') }
      row.classList.add('cs-more')
      const w = row.querySelector('li').offsetWidth, V = row.clientWidth - px(start)
      let k = Math.floor(V / (w + g0)); while (k > 1 && (V - (k + 0.5) * w) / k < g0) k--
      return row.style.setProperty('--dg', Math.max(g0, (V - (k + 0.5) * w) / k).toFixed(2) + 'px')
    }
    const W = row.clientWidth - pl - px(end), g = n > 7 ? Math.min(g0, 8) : g0, fitw = (W - dots - (n - 1) * g) / n
    if (fitw >= px('--dmin')) { row.style.setProperty('--dw', Math.min(fitw, px('--dmax') || 44).toFixed(2) + 'px'); return row.style.setProperty('--dg', g + 'px') }
    row.classList.add('cs-more')
    const V = row.clientWidth - pl; let k = Math.max(1, Math.floor(V / (34 + g))), w = 0
    while (k > 1 && (w = (V - k * g) / (k + 0.5)) < 34) k--
    w = (V - k * g) / (k + 0.5)
    row.style.setProperty('--dw', Math.min(w, 48).toFixed(2) + 'px'); row.style.setProperty('--dg', g + 'px')
  }

  function mount(node, c) {
    root = node; cfg = c; root.classList.add('cs'); root.classList.toggle('cs-many', c.rooms.length > 9); root.style.setProperty('--r0', home().ratio)
    root.style.setProperty('--frame', c.home.frame); root.style.setProperty('--win', c.home.win); root.style.setProperty('--line', c.home.line)
    root.append(
      (tieEl = el('<svg class="cs-tie" aria-hidden="true"><path/></svg>')),
      el('<div class="cs-spots"></div>'),
      el('<div class="cs-top"><a class="cs-seal" href="' + c.back + '" aria-label="' + T('leave') + '">' + c.emblem + '</a>' +
        '<div class="cs-pills">' + book('cs-sm') +
        (c.parking ? '<button class="cs-pill cs-park" data-a="park" aria-label="' + T('parking') + '"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 16V7.5a5.5 5.5 0 0 1 11 0V16M7.3 13V6.6h2.2a2 2 0 0 1 0 4H7.3"/></svg><span>' + T('parking') + '</span></button>' : '') +
        '<button class="cs-pill" data-a="plan"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2h14v14H2zM2 8h6M8 2v9M8 14v2M12 8h4"/></svg><span>' + T('plan') + '</span></button>' +
        '<button class="cs-pill cs-ico" data-a="full" aria-label="' + T('full') + '"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 7V2h5M11 2h5v5M16 11v5h-5M7 16H2v-5"/></svg></button>' +
        '<a class="cs-pill cs-ico" href="' + c.back + '" aria-label="' + T('leave') + '"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14"/></svg></a></div></div>'),
      el('<div class="cs-dock"><div class="cs-head"><p class="cs-lab cs-soft cs-where">' + lab([c.project, T('no'), c.home.floor]) + '</p>' +
        '<p class="cs-lab cs-fine2" aria-hidden="true">' + lab(c.fine) + '</p></div>' +
        '<div class="cs-now"><h1 class="cs-h" aria-live="polite"></h1><div class="cs-call">' +
        '<button data-a="prev" aria-label="' + T('prev') + '"><svg viewBox="0 0 8 9"><path d="M8 0v9L0 4.5z"/></svg></button>' +
        '<button data-a="next" aria-label="' + T('next') + '"><svg viewBox="0 0 8 9"><path d="M0 0v9l8-4.5z"/></svg></button></div></div>' +
        '<ol class="cs-doors" style="--n:' + c.rooms.length + '">' + c.rooms.map((r, i) => '<li' + (i && r.on !== c.rooms[i - 1].on ? ' class="cs-next"' : '') + '><button data-go="' + r.id + '" aria-label="' + (i + 1) + ', ' + r.name.join('') + '">' + win(r) + '<b>' + (i + 1) + '</b><span class="cs-dn">' + (r.short || '') + '</span></button></li>').join('') + '</ol>' +
        '<p class="cs-lab cs-fine">' + lab(c.fine) + '</p></div>'),
      (wall = el('<div class="cs-wall"><svg aria-hidden="true"><path class="wl" fill-rule="evenodd"/><path class="hl"/><circle class="hk" r="2.4"/><circle class="hk" r="2.4"/></svg>' +
        '<img class="cs-thing" alt="" hidden><span class="cs-plate" hidden></span><div class="cs-say"></div></div>')),
    )
    hole = wall.querySelector('.wl'); rim = wall.querySelector('.hl'); feet = wall.querySelectorAll('.hk')
    say = wall.querySelector('.cs-say'); plate = wall.querySelector('.cs-plate'); thing = wall.querySelector('.cs-thing')
    // a room picture that fails leaves a shut door, not a broken picture
    for (const im of root.querySelectorAll('.cs-win img')) im.onerror = () => im.replaceWith(document.createElement('i'))
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go],[data-a],[data-f],[data-home],[data-way]'); if (!b || busy) return
      if (b.dataset.go) return cfg.go(b.dataset.go)
      if (b.dataset.f) { sheet(cfg.floors[b.dataset.f]); return plan.querySelector('[aria-pressed=true]').focus({ preventScroll: true }) }
      if (b.dataset.home) return pick(b.dataset.home)
      if (b.dataset.way) { parkWay = b.dataset.way; return pick(parkNo) }
      const a = b.dataset.a, i = cfg.rooms.findIndex((r) => r.id === cur), n = cfg.rooms.length
      if (a === 'prev') cfg.go(cfg.rooms[(i + n - 1) % n].id)
      if (a === 'next') cfg.go(cfg.rooms[(i + 1) % n].id)
      if (a === 'plan') { if (plan) shut(); else open() }
      if (a === 'shut') shut()
      if (a === 'park') parking()
      if (a === 'unpark') unpark()
      if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(() => {}) }
      if (a === 'unnote') unnote()
    })
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (park) return unpark(); unnote(); if (!wide()) shut() } }, { signal: c.signal })
    const size = () => root.style.setProperty('--csh', root.clientHeight + 'px')
    const again = () => { size(); rowfit(); fit(); if (wall.classList.contains('on')) draw(1); tuck(); off.clear(); reach(); pill(); if (plan && !veil && !wide()) shut() }
    addEventListener('resize', again, { signal: c.signal })
    c.signal.addEventListener('abort', () => offBack())
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { geoKey = ''; again() })
    if (!document.fullscreenEnabled || !root.requestFullscreen) root.querySelector('[data-a=full]').hidden = true
    size(); rowfit(); fit(); if (wide()) open()
  }

  // The plate tucks down to its first two lines while the visitor looks around (phones only).
  // Its first line then reads the small print, so "computer-generated image" never leaves the view.
  function tuck() {
    const d = root.querySelector('.cs-dock'), n = root.querySelector('.cs-now')
    root.style.setProperty('--tuck', d.offsetHeight - n.offsetTop - n.offsetHeight - 8 + 'px')
    root.style.setProperty('--dockh', d.offsetHeight + 'px')
  }
  let lookT
  function looking(on) { clearTimeout(lookT); if (on) { unnudge(); root.classList.add('looking') } else lookT = setTimeout(() => root.classList.remove('looking'), 1100) }

  // Once, after the first door opens: a small pill says the view can be dragged. It leaves at the first drag or walk.
  function hintDrag() {
    if (nudged || nudge || cfg.drag === false) return
    nudge = el('<p class="cs-drag" aria-hidden="true"><svg viewBox="0 0 30 8"><path d="M3 4h24"/><circle cx="3" cy="4" r="1.7"/><circle cx="27" cy="4" r="1.7"/><circle class="m" cx="15" cy="4" r="2.7"/></svg>' +
      T(matchMedia('(pointer: coarse)').matches ? 'swipe' : 'drag') + '</p>')
    root.append(nudge); pill()
  }
  function unnudge() { nudged = true; over.clear(); clearTimeout(chooseT); chooseT = 0; if (nudge) { const n = nudge; nudge = null; n.classList.add('off'); setTimeout(() => n.remove(), 450) } }
  // The pill gives way to a walking point or a note dot that comes to stand where it is, and returns when that has moved on.
  // It stands above the plate; if a point already stands there when it appears, it stands under the top buttons instead.
  // It chooses again when a point has come to rest under it (the view moved by itself: an arrival, a turn, a new size),
  // so it never stays faded while its other place is free.
  let choosing = false, chooseT = 0
  function pill() {
    if (!nudge) return
    choosing = true
    for (const up of [false, true]) {
      nudge.classList.toggle('up', up)
      const hw = nudge.offsetWidth / 2
      nbox = [nudge.offsetLeft - hw - 4, nudge.offsetTop - 4, nudge.offsetLeft + hw + 4, nudge.offsetTop + nudge.offsetHeight + 4]
      over.clear(); for (const [id, a] of pos) under(id, a[0], a[1], a[2])
      if (!over.size) break
    }
    choosing = false
  }
  function under(id, x, y, show) {
    const b = show && nbox && root.querySelector('[data-s="' + id + '"]'); let hit = false
    if (b) {
      const walk = b.classList.contains('cs-walk'), hw = walk ? (b._hw || (b._hw = b.offsetWidth / 2)) : 22
      hit = x + hw > nbox[0] && x - hw < nbox[2] && (walk ? y + 4 > nbox[1] && y - 58 < nbox[3] : y + 22 > nbox[1] && y - 22 < nbox[3])
    }
    if (hit) over.add(id); else over.delete(id)
    nudge.classList.toggle('shy', over.size > 0)
    if (choosing) return
    if (!over.size) { clearTimeout(chooseT); chooseT = 0 } else if (!chooseT) chooseT = setTimeout(() => { chooseT = 0; pill() }, 260)
  }

  function room(id) {
    cur = id; const r = find(id), row = root.querySelector('.cs-doors')
    if (plan && shown !== floorOf(r)) sheet(floorOf(r))
    root.querySelector('.cs-now .cs-h').innerHTML = name(r); root.querySelector('.cs-where').innerHTML = where(r)
    for (const p of root.querySelectorAll('.cs-fine,.cs-fine2')) p.innerHTML = lab(r.fine || cfg.fine)
    for (const b of root.querySelectorAll('[data-go]')) { if (b.dataset.go === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') }
    const b = row.querySelector('[aria-current]')
    if (b && row.scrollWidth > row.clientWidth + 1) row.scrollTo({ left: b.parentNode.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: rm() ? 'auto' : 'smooth' })
    stand()
    unnote(); fit(); tuck()
    if (!wall.classList.contains('on')) hintDrag()
  }

  // list: {id, kind: 'walk', to, label}, {id, kind: 'info', lab: [..], title, text} or {id, kind: 'park', label}, which opens the parking card
  function spots(list) {
    const box = root.querySelector('.cs-spots'); box.replaceChildren(); pos.clear(); off.clear(); over.clear(); if (nudge) nudge.classList.remove('shy')
    for (const s of list) {
      const b = s.kind === 'walk'
        ? el('<button class="cs-walk" data-go="' + s.to + '"><span>' + s.label + '</span><i class="cs-d"></i></button>')
        : s.kind === 'park'
          ? el('<button class="cs-walk" data-a="park"><span>' + s.label + '</span><i class="cs-d"></i></button>')
          : el('<button class="cs-info" aria-expanded="false" aria-label="' + s.title + '"><i></i></button>')
      b.dataset.s = s.id; b.style.display = 'none'
      if (s.kind === 'info') b.onclick = () => (b.getAttribute('aria-expanded') === 'true' ? unnote() : tell(b, s))
      box.append(b)
    }
  }
  function place(id, x, y, show) {
    const b = root.querySelector('[data-s="' + id + '"]'); if (!b) return
    b.style.display = show ? '' : 'none'; b.style.transform = 'translate(' + x + 'px,' + y + 'px)'
    const at = [x, y, show]; pos.set(id, at); seen(id, b, at); if (id === noteFor) tie(); if (nudge) under(id, x, y, show)
  }
  // A point whose middle stands under the plate, the plan or a button of the top bar cannot be seen. It leaves the tab
  // order (the row of doors and the plan still reach its room), and a dot there gets no line to its note.
  // The panels are measured where they rest, once per frame; the middle of a point is measured once (off).
  let panes = null
  function hid(x, y) {
    if (!panes) {
      panes = [...root.querySelectorAll('.cs-dock,.cs-plan,.cs-top>*')].map((n) => {
        let l = 0, t = 0; for (let e = n; e && e !== root; e = e.offsetParent) { l += e.offsetLeft; t += e.offsetTop }
        return [l, t, l + n.offsetWidth, t + n.offsetHeight]
      })
      requestAnimationFrame(() => { panes = null })
    }
    return panes.some((r) => x > r[0] && x < r[2] && y > r[1] && y < r[3])
  }
  function seen(id, b, at) {
    if (!at[2]) return
    let o = off.get(id)
    if (!o) { const r = b.getBoundingClientRect(), R = root.getBoundingClientRect(); if (!r.width) return; off.set(id, (o = [(r.left + r.right) / 2 - R.left - at[0], (r.top + r.bottom) / 2 - R.top - at[1]])) }
    b.tabIndex = hid(at[0] + o[0], at[1] + o[1]) ? -1 : 0
  }
  // The panels have moved (the plan opened or shut, the window changed): look at every point again.
  function reach() {
    panes = null
    for (const [id, at] of pos) { const b = root.querySelector('[data-s="' + id + '"]'); if (b) seen(id, b, at) }
    tie()
  }
  function tell(b, s) {
    unnote(); b.setAttribute('aria-expanded', 'true'); noteFor = s.id
    note = el('<aside class="cs-note"><p class="cs-lab cs-soft">' + lab(s.lab) + '</p><b>' + s.title + '</b><span>' + s.text + '</span>' +
      '<button class="cs-x" data-a="unnote" aria-label="' + T('close') + '">' + X + '</button></aside>')
    root.append(note); fit(); tie(); note.addEventListener('animationend', tie); tieEl.classList.add('on')
  }
  function unnote() {
    if (note) { note.remove(); note = null }
    noteFor = ''; tieEl.classList.remove('on'); tieEl.firstChild.setAttribute('d', '')
    for (const b of root.querySelectorAll('.cs-info')) b.setAttribute('aria-expanded', 'false')
  }
  // The note is joined to its dot by one line with quarter turns only, the same white as the stem of a walking point.
  function tie() {
    const p = tieEl.firstChild, at = note && pos.get(noteFor)
    if (!at || !at[2] || hid(at[0], at[1])) return p.setAttribute('d', '')
    const R = root.getBoundingClientRect(), n = note.getBoundingClientRect(), l = n.left - R.left, t = n.top - R.top, r = l + n.width, b = t + n.height, x = at[0], y = at[1]
    if (x > l && x < r && y > t && y < b) return p.setAttribute('d', '')
    const edge = y < t ? t : b, beside = y >= t + 14 && y <= b - 14, cx = beside ? (x < l ? l : r) : x < l + 14 ? l + 28 : r - 28
    if (x >= l + 14 && x <= r - 14) return p.setAttribute('d', 'M' + x + ' ' + y + 'V' + edge)
    // Sideways the line stays short: a dot on the far side of the room keeps its ring and gets no line.
    if (Math.abs(cx - x) > FAR) return p.setAttribute('d', '')
    if (beside) return p.setAttribute('d', 'M' + x + ' ' + y + 'H' + cx)
    // The corner is a true quarter circle, like every turn in the system.
    const sx = cx > x ? 1 : -1, sy = edge > y ? 1 : -1, q = Math.min(14, Math.abs(cx - x) / 2, Math.abs(edge - y) / 2)
    p.setAttribute('d', 'M' + x + ' ' + y + 'H' + (cx - sx * q) + 'A' + q + ' ' + q + ' 0 0 ' + (sx * sy > 0 ? 1 : 0) + ' ' + cx + ' ' + (y + sy * q) + 'V' + edge)
  }

  // The plan, with a number for every view on it. A tour with more than one plan has its floors in a row under the drawing.
  // Whose maps the neighbourhood is modelled from stands on the plans of the building; the home's own is too tall for one more line.
  function open() {
    plan = el('<section class="cs-plan" aria-label="' + T('floorPlan') + '"></section>')
    if (!wide()) { veil = el('<div class="cs-veil" data-a="shut"></div>'); root.append(veil); offBack = onBack(shut) }
    root.append(plan); sheet(floorOf(find(cur)))
  }
  function sheet(f) {
    const h = cfg.home; shown = f
    plan.innerHTML = '<p class="cs-lab cs-soft">' + lab(f.id ? [cfg.project] : [cfg.project, h.floor]) + '</p>' +
      '<h2 class="cs-h">' + (f.id ? f.title : '<small>' + T('noShort') + '</small>' + h.no) + '</h2><p class="cs-soft">' + (f.id ? f.text || '' : h.facts) + '</p>' +
      '<div class="cs-map" style="--r:' + f.ratio + '"><img src="' + f.src + '" alt="">' +
      '<svg class="cs-cone" viewBox="-50 -50 100 100" aria-hidden="true"><path d="M-9.9 -9.9L-35.36 -35.36A50 50 0 0 1 35.36 -35.36L9.9 -9.9A14 14 0 0 0 -9.9 -9.9Z"/></svg>' +
      cfg.rooms.map((r, i) => (r.pt && floorOf(r) === f ? '<button class="cs-pt" data-go="' + r.id + '"' + (r.id === cur ? ' aria-current="true"' : '') + ' style="left:' + r.pt[0] * 100 + '%;top:' + r.pt[1] * 100 + '%" aria-label="' + (i + 1) + ', ' + r.name.join('') + '">' + (i + 1) + (r.short ? '<span aria-hidden="true">' + r.short + '</span>' : '') + '</button>' : '')).join('') +
      '</div>' + (cfg.floors.length > 1 ? '<div class="cs-floors">' + cfg.floors.map((x, i) => '<button data-f="' + i + '" aria-pressed="' + (x === f) + '">' + (x.title || h.floor) + '</button>').join('') + '</div>' : '') +
      book('') + (f.id && cfg.credit ? '<p class="cs-credit">' + cfg.credit + '</p>' : '') + '<button class="cs-x" data-a="shut" aria-label="' + T('closePlan') + '">' + X + '</button>'
    cone = plan.querySelector('.cs-cone'); stand(); fit(); yaw(lastYaw); reach()
  }
  // The cone stands at the visitor's own number, while the plan shows the floor they are on.
  function stand() {
    if (!cone) return
    const r = find(cur), at = r && floorOf(r) === shown && r.pt
    cone.style.display = at ? '' : 'none'
    if (at) { cone.style.left = at[0] * 100 + '%'; cone.style.top = at[1] * 100 + '%' }
  }
  function shut() { offBack(); if (plan) plan.remove(); if (veil) veil.remove(); plan = veil = cone = shown = null; if (root) reach() }
  function yaw(rad) { lastYaw = rad; if (cone) cone.style.transform = 'rotate(' + rad + 'rad)' }

  // The parking under the building: the space of one home, the way in and the way out with the turning circles a car needs.
  // cfg.parking = { data (content/parking.json), homes: [{ no, name, floor, win, frame, line, ink, fact, alt }], open, chosen(no) }. It opens on the
  // home of this tour, or on the one a link asks for (open). chosen hears which home is shown, and '' when the card closes.
  function parking(no = cfg.home.no, linked) {
    if (park || busy) return
    unnote(); if (!wide()) shut()
    parkFrom = opener()
    if (!linked) offBack = onBack(unpark) // whoever came by a link goes back to where it stood
    parkVeil = el('<div class="cs-veil cs-gveil" data-a="unpark"></div>')
    park = el('<section class="cs-gsheet" role="dialog" aria-modal="true" aria-label="' + T('parking') + '">' +
      '<div class="cs-ghead"><p class="cs-lab cs-soft">' + lab([cfg.project, T('ground')]) + '</p><h2 class="cs-h" aria-live="polite"></h2><p class="cs-soft cs-gfact"></p>' +
      '<div class="cs-way"><button data-way="in">' + T('wayIn') + '</button><button data-way="out">' + T('wayOut') + '</button></div></div>' +
      '<div class="cs-gdraw"></div>' +
      '<div class="cs-gpick"><p class="cs-lab cs-soft">' + T('choose') + '</p><ol class="cs-homes">' +
      cfg.parking.homes.map((h) => '<li style="--f:' + h.no[0] + ';--s:' + (+h.no % 100) + '" data-fl="' + h.floor + '"><button data-home="' + h.no + '" aria-label="' + h.name + ', ' + h.floor + '">' + homeDoor(h) + '<b>' + h.no + '</b></button></li>').join('') + '</ol></div>' +
      '<ul class="cs-key"><li class="k-in"><i class="k-drive"></i>' + T('drive') + '</li><li class="k-out"><i class="k-leave"></i>' + T('backOut') + '</li><li><i class="k-turn"></i>' + T('circle') + '</li></ul>' +
      '<p class="cs-gfine">' + T('planned') + '</p>' +
      '<button class="cs-x" data-a="unpark" aria-label="' + T('close') + '">' + X + '</button></section>')
    for (const n of root.children) n.inert = true
    root.append(parkVeil, park); pick(no); fit()
    // opened by a link nothing was pressed yet, and a ring round the home would only puzzle: the card itself takes the focus
    if (linked) park.tabIndex = -1
    ;(linked ? park : park.querySelector('[data-home][aria-pressed=true]')).focus({ preventScroll: true })
  }
  function pick(no) {
    const g = cfg.parking, h = g.homes.find((x) => x.no === no)
    parkNo = no
    park.style.setProperty('--hw', h.win); park.style.setProperty('--hf', h.frame); park.style.setProperty('--hi', h.ink)
    park.querySelector('.cs-h').innerHTML = '<small>' + T('parking') + '</small>' + no
    park.querySelector('.cs-gfact').textContent = h.fact
    park.querySelector('.cs-gdraw').innerHTML = drawParking(g.data, no, parkWay, { alt: h.alt, stairs: T('stairs'), bins: T('bins'), radii: T('radii') })
    park.dataset.show = parkWay
    for (const b of park.querySelectorAll('[data-home]')) b.setAttribute('aria-pressed', b.dataset.home === no)
    for (const b of park.querySelectorAll('[data-way]')) b.setAttribute('aria-pressed', b.dataset.way === parkWay)
    g.chosen?.(no)
  }
  function unpark() {
    if (!park) return
    offBack()
    park.remove(); parkVeil.remove(); park = parkVeil = null
    for (const n of root.children) n.inert = false
    returnTo(parkFrom)
    parkFrom = null
    cfg.parking.chosen?.('')
  }

  // Walking: the view draws back into a door in a white wall, the room changes behind it, the door opens again.
  // The first walk takes its time; later ones take about a second.
  // A slow picture: after cfg.slow the wall says so and offers the way back, and the wait goes on. A failed picture, or one
  // that has not come after cfg.patience: the wall says so and offers "Try again" and "Go back"; if the picture still
  // arrives while that screen is up, the door opens by itself. `turn` counts the walks, so that a picture arriving for a
  // walk the visitor has given up changes nothing here.
  const within = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('too slow') })])
  const clear = () => { wall.classList.remove('on', 'quick'); hole.setAttribute('d', ''); rim.setAttribute('d', ''); say.innerHTML = ''; busy = false; hush(false); refocus() }
  const naming = (id) => '<p class="cs-lab cs-soft">' + where(find(id), true) + '</p><p class="cs-h">' + name(find(id)) + '</p>'
  const wayBack = (id, from) => (from && from !== id ? '<button class="cs-back" data-a="back">' + T('back') + '</button>' : '')
  const goBack = (from) => { const b = say.querySelector('[data-a=back]'); if (b) b.onclick = () => { turn++; busy = false; cfg.go(from) } }
  async function wipe(swap, id) {
    if (busy) return; unpark(); busy = true; unnote(); if (cur) unnudge(); if (!wide()) shut(); hush(true); root.classList.add('behind')
    const my = ++turn, from = cur, up = wall.classList.contains('held'), quick = walks++ > 0 && !up
    plate.hidden = thing.hidden = true
    say.innerHTML = naming(id)
    wall.classList.toggle('quick', quick)
    if (!up) { wall.classList.add('on'); fit(); await run(0, 1, quick ? 320 : 480); wall.classList.add('held') } else { fit(); draw(1) }
    const got = Promise.resolve().then(swap), slow = setTimeout(() => { if (my === turn) still(id, from) }, cfg.slow || 8000)
    let ok = true
    try { await Promise.all([within(got, cfg.patience || 30000), wait(rm() ? 0 : quick ? 240 : 420)]) } catch { ok = false }
    clearTimeout(slow)
    if (my !== turn) return   // the visitor went back while this picture was still on its way
    if (!ok) return lost(swap, id, from, got, my)
    enter(id, quick)
  }
  async function enter(id, quick) {
    if (say.childElementCount > 2) { say.innerHTML = naming(id); fit() }
    room(id)
    wall.classList.remove('held'); root.classList.remove('behind'); await wait(rm() ? 0 : quick ? 40 : 140); await run(1, 0, quick ? 420 : 760)
    clear()
    const no = cfg.parking && cfg.parking.open   // a link to one home's space: the card opens once the door has
    if (no) { cfg.parking.open = ''; parking(no, true) } else hintDrag()
  }
  // Still waiting: one quiet line under the room's name, and the way back. The door stays where it is unless the words no longer fit.
  function still(id, from) {
    say.insertAdjacentHTML('beforeend', '<p class="cs-soft cs-about" role="status">' + T('slow') + '</p>' + wayBack(id, from)); goBack(from)
    const fits = say.getBoundingClientRect().bottom <= root.getBoundingClientRect().bottom - 10
    if (fits) geoKey = root.clientWidth + ' ' + root.clientHeight + ' ' + say.childElementCount + ' ' + say.textContent.length; else draw(1)
  }
  function lost(swap, id, from, got, my) {
    const w = T('lost')
    say.innerHTML = '<p class="cs-lab cs-soft">' + where(find(id), true) + '</p><p class="cs-h">' + w[0] + '<em>' + w[1] + '</em></p>' +
      '<p class="cs-soft cs-about">' + T('lostWhy') + '</p>' +
      '<button class="cs-ab" data-a="again"><span>' + T('again') + '</span><i class="cs-d"></i></button>' + wayBack(id, from)
    wall.classList.remove('quick'); wall.classList.add('on', 'held'); fit(); draw(1)
    say.querySelector('[data-a=again]').onclick = () => { turn++; busy = false; wipe(swap, id) }
    goBack(from)
    say.querySelector('[data-a=again]').focus({ preventScroll: true })
    // the picture came after all, and the visitor is still here: open the door
    if (got) got.then(() => { if (my === turn && busy && wall.classList.contains('held')) enter(id) }, () => {})
  }
  // Arriving: the home's door stands shut in the wall until the visitor opens it.
  function arrive() {
    const h = cfg.home, w = T('step')
    say.innerHTML = '<p class="cs-lab cs-soft">' + lab([cfg.project, h.floor]) + '</p><p class="cs-h">' + w[0] + '<em>' + w[1] + '</em></p>' +
      '<p class="cs-soft cs-about">' + h.about + '</p><button class="cs-ab" data-a="enter"><span>' + T('open') + '</span><i class="cs-d"></i></button>' + (cfg.hint ? '<p class="cs-hint">' + cfg.hint + '</p>' : '')
    plate.textContent = h.no; plate.hidden = false
    if (h.thing) { thing.src = h.thing; thing.hidden = false }
    wall.classList.add('on', 'held'); root.classList.add('behind'); fit(); draw(1); busy = true; hush(true)
    return new Promise((done) => {
      say.querySelector('[data-a=enter]').onclick = async () => {
        wall.classList.remove('held'); root.classList.remove('behind'); await wait(rm() ? 0 : 160); await run(1, 0, 900)
        clear(); hintDrag(); done()
      }
    })
  }
  return { mount, room, spots, place, yaw, wipe, arrive, looking }
}
