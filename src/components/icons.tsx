// The Cavo Sol icon set: drawn on a 24 grid from the brand arch (doors, windows, canopies and
// shields are arches), one 1.25 hairline, round ends; a small sun dot (.s) is the only fill.
// Generated from the design sheet; keep new icons in the same grammar.

import { RTL, source } from '@/lib/i18n'

export const ICONS = {
  arch: '<path d="M6 21V11a6 6 0 0 1 12 0v10"/><path d="M3.5 21h17"/>',
  home: '<path d="M5 21V10a7 7 0 0 1 14 0v11"/><path d="M5 15.5h14"/><circle class="s" cx="14.5" cy="13.6" r="1.6"/><path d="M3 21h18"/>',
  arrow: '<path d="M4 12h15.5"/><path d="M14.5 7a5 5 0 0 0 5 5 5 5 0 0 0-5 5"/>',
  'arrow-up-right': '<path d="M7 17L17.5 6.5"/><path d="M9.5 6.5h8v8"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c-5 4.6-5 12.4 0 17 5-4.6 5-12.4 0-17z"/>',
  download: '<path d="M12 4v11"/><path d="M7.5 11a4.5 4.5 0 0 0 4.5 4.5 4.5 4.5 0 0 0 4.5-4.5"/><path d="M4.5 19.5h15"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path d="M4 9h16M8 15h12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  share: '<path d="M12 15V4"/><path d="M7.5 8.5A4.5 4.5 0 0 0 12 4a4.5 4.5 0 0 0 4.5 4.5"/><path d="M5 12.5v7.5h14v-7.5"/>',
  copy: '<path d="M9 9h10v11.5H9z"/><path d="M6 16H5V4.5h10V6"/>',
  heart: '<path d="M12 19.5S4.5 15 4.5 9.6A3.6 3.6 0 0 1 12 8a3.6 3.6 0 0 1 7.5 1.6C19.5 15 12 19.5 12 19.5z"/>',
  info: '<path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M12 11.5V17M12 8.5v0"/>',
  search: '<path d="M5.5 11a5.5 5.5 0 1 1 11 0 5.5 5.5 0 0 1-11 0z"/><path d="M15 15l5 5"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  sound: '<path d="M5 15v-2M9 18V7M13 15v-5M17 17v-8M21 13v-1" />',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  bed: '<path d="M3.5 18.5V8.5"/><path d="M3.5 14h17v4.5"/><path d="M6 14v-1.5a2.5 2.5 0 0 1 5 0V14"/><path d="M12.5 14v-2.5h5a3 3 0 0 1 3 3"/>',
  bath: '<path d="M3.5 12.5h17"/><path d="M5 12.5v2a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-2"/><path d="M7 12.5V7a2.5 2.5 0 0 1 5 0"/><path d="M8 18.5L7 20.5M16 18.5l1 2"/>',
  area: '<path d="M5 19V10a7 7 0 0 1 14 0v9z"/><path d="M3 21.5h18"/><path d="M3 20.5v2M21 20.5v2"/>',
  balcony: '<path d="M6 14V9a6 6 0 0 1 12 0v5"/><path d="M3.5 14h17"/><path d="M3.5 20.5h17"/><path d="M6 14v6.5M10 14v6.5M14 14v6.5M18 14v6.5"/>',
  floor: '<path d="M3.5 20.5h4v-4h4v-4h4v-4h4.5"/><path d="M14 4.5h6"/>',
  parking: '<path d="M5 21V10a7 7 0 0 1 14 0v11"/><path d="M10 18v-7h2.6a2.1 2.1 0 0 1 0 4.2H10"/>',
  sun: '<path d="M7 16a5 5 0 0 1 10 0"/><path d="M3 16h18"/><path d="M12 5.5v2.5M5.2 8.7l1.8 1.8M18.8 8.7L17 10.5M2.8 12.5h0M21.2 12.5h0"/><path d="M7 19.5h10"/>',
  sea: '<path d="M3 10c1.5 0 1.5-1.5 3-1.5S7.5 10 9 10s1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5"/><path d="M3 15c1.5 0 1.5-1.5 3-1.5S7.5 15 9 15s1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5"/><path d="M6 19.5h12"/>',
  pin: '<path d="M12 21.5c-4.2-4.4-6.5-7.7-6.5-11a6.5 6.5 0 0 1 13 0c0 3.3-2.3 6.6-6.5 11z"/><path d="M9.5 12.5v-2a2.5 2.5 0 0 1 5 0v2"/>',
  phone: '<path d="M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5z"/><path d="M10 9V8a2 2 0 0 1 4 0v1"/><path d="M10.5 17.5h3"/>',
  chat: '<path d="M4.5 17V10a7.5 7.5 0 0 1 15 0v7H9l-4.5 3.5z"/><path d="M9 12.5h6"/>',
  mail: '<path d="M3.5 6.5h17v12h-17z"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.8"/><circle class="s" cx="16.6" cy="7.4" r="1.1"/>',
  calendar: '<path d="M4 6.5h16v14H4z"/><path d="M4 10.5h16"/><path d="M8 4v4M16 4v4"/><path d="M10 18v-2a2 2 0 0 1 4 0v2"/>',
  video: '<path d="M3.5 7h12v10h-12z"/><path d="M15.5 10.5l5-3v9l-5-3"/><path d="M7 14v-1.5a2.5 2.5 0 0 1 5 0V14"/>',
  brochure: '<path d="M6 3.5h8.5l3.5 3.5v13.5H6z"/><path d="M9 16v-3.5a3 3 0 0 1 6 0V16"/><path d="M8.5 16h7"/>',
  cube: '<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7z"/><path d="M4.5 7.7L12 12l7.5-4.3M12 12v8.5"/>',
  shield: '<path d="M5.5 6.5V11c0 4.6 2.8 7.8 6.5 9.5 3.7-1.7 6.5-4.9 6.5-9.5V6.5A6.5 6.5 0 0 0 12 3.5a6.5 6.5 0 0 0-6.5 3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  legal: '<path d="M12 4v16.5M8 20.5h8"/><path d="M5 7.5a7 4 0 0 1 14 0"/><path d="M5 7.5L3 13a2 2 0 0 0 4 0L5 7.5zM19 7.5L17 13a2 2 0 0 0 4 0l-2-5.5z"/>',
  key: '<path d="M3.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0z"/><path d="M10.5 12h10M17 12v3M20.5 12v2.5"/>',
  payment: '<path d="M3.5 6.5h17v11h-17z"/><path d="M3.5 10h17"/><circle class="s" cx="16.5" cy="14" r="1.5"/><path d="M6.5 14h5"/>',
  plane: '<path d="M12 3.5c.8 0 1.3.8 1.3 2v4.5l7 4v2l-7-2v4l2 1.5v1.5L12 20l-3.3 1v-1.5l2-1.5v-4l-7 2v-2l7-4V5.5c0-1.2.5-2 1.3-2z"/>',
  beach: '<path d="M4 12a8 8 0 0 1 16 0z"/><path d="M12 12v8.5"/><path d="M8 12a4 6 0 0 1 8 0"/><path d="M4 20.5h16"/>',
  marina: '<path d="M12 4v13"/><path d="M12 5.5c3 2.5 5 6 5 10H12"/><path d="M10.5 8c-2 2.2-3.5 4.6-3.5 7.5h3.5"/><path d="M4 17.5h16l-2 3H6z"/>',
  dining: '<path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M10 8.5v4a1.2 1.2 0 0 1-2.4 0v-4M8.8 12.5V18"/><path d="M15 18V8.5a2 2 0 0 0-1.8 2v4.5H15"/>',
  shop: '<path d="M5 11v9.5h14V11"/><path d="M3.5 11a2.2 2.2 0 0 0 4.3 0 2.2 2.2 0 0 0 4.2 0 2.2 2.2 0 0 0 4.2 0 2.2 2.2 0 0 0 4.3 0L19 5H5z"/><path d="M10 20.5v-3.5a2 2 0 0 1 4 0v3.5"/>',
  school: '<path d="M4.5 20.5V12h15v8.5"/><path d="M3.5 12L12 6l8.5 6"/><path d="M10 20.5v-3a2 2 0 0 1 4 0v3"/><path d="M12 6V2.8h3"/><path d="M3 20.5h18"/>',
  health: '<path d="M5 21V10a7 7 0 0 1 14 0v11"/><path d="M12 9.5v6M9 12.5h6"/><path d="M3 21h18"/>',
  'tree-cypress': '<path d="M7.5 17.5V8.6c0-2.3.8-4.2 2.5-5.6 1.7 1.4 2.5 3.3 2.5 5.6v8.9z"/><path d="M14 17.5v-5.2c0-1.6.6-2.8 1.75-3.8 1.15 1 1.75 2.2 1.75 3.8v5.2z"/><path d="M10 17.5v3M15.75 17.5v3"/><path d="M5 20.5h14"/>',
  'tree-olive': '<path d="M4 12.5a8 7.5 0 0 1 16 0c-1.8 1.4-3.5 1.4-5.33 0-1.8 1.4-3.5 1.4-5.34 0-1.8 1.4-3.5 1.4-5.33 0z"/><path d="M12 20.5c0-2.6-.6-4.6-2.2-6.4"/><path d="M11.7 17.4c.5-1.4 1.5-2.4 2.8-3"/><path d="M6.5 20.5h11"/>',
  'tree-round': '<path d="M6 13.5V9.5a6 6 0 0 1 12 0v4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M12 20.5v-5"/><path d="M12 17.6l1.8-1.6"/><circle class="s" cx="14.6" cy="9.6" r="1.25"/><circle class="s" cx="9.6" cy="12.2" r="1.1"/><path d="M7 20.5h10"/>',
  'tree-palm': '<path d="M12.5 20.5c.3-4 0-7.5-1-11"/><path d="M11.5 9.5a5 5 0 0 0-8 2.5"/><path d="M11.5 9.5a5 5 0 0 1 8 2.5"/><path d="M11.5 9.5a4.5 4.5 0 0 0-5.5-5"/><path d="M11.5 9.5a4.5 4.5 0 0 1 5.5-5"/><path d="M7 20.5h10"/>',
  branch: '<path d="M4.5 19.5C8.5 15.5 12.5 11 19.5 4.5"/><path d="M8.6 15.4C6.2 15 5 12.8 5.4 10.6c2.3.4 3.6 2.6 3.2 4.8z"/><path d="M12.3 11.5c2.3.6 4.5-.3 5.6-2.3-2.3-.7-4.6.2-5.6 2.3z"/><path d="M12.3 11.6c-1.7-1.7-1.9-4.3-.4-6.1 1.6 1.6 1.9 4.2.4 6.1z"/><circle class="s" cx="19.5" cy="4.5" r="1.2"/>',
} as const

export type IconName = keyof typeof ICONS

// arrows point the way the page reads
const body = (name: IconName) => (RTL && (name === 'arrow' || name === 'arrow-up-right') ? `<g transform="matrix(-1 0 0 1 24 0)">${ICONS[name]}</g>` : ICONS[name])

/** An arch icon. Decorative by default; pass a label when it stands alone. */
export function Icon({
  name,
  label,
  className = '',
}: {
  name: IconName
  label?: string
  className?: string
}) {
  return (
    <svg
      className={`ic ${className}`}
      viewBox="0 0 24 24"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: body(name) }}
    />
  )
}

/** The link arrow (replaces the "→" glyph): sits in the <i> that links slide on hover. */
export function Ar() {
  return (
    <i className="ar" aria-hidden="true">
      <Icon name="arrow" />
    </i>
  )
}

/**
 * The arch door: a small arch that holds a button's icon. On hover the sun rises inside it
 * and the icon passes through (out one side, in the other).
 */
export function Door({ name = 'arrow' }: { name?: IconName }) {
  return (
    <span className={`door ${name.startsWith('arrow') ? 'door--x' : 'door--y'}`} aria-hidden="true">
      <span className="door-sun" />
      <Icon name={name} className="door-a" />
      <Icon name={name} className="door-b" />
    </span>
  )
}

const KEYWORDS: [RegExp, IconName][] = [
  [/airport|flight/i, 'plane'],
  [/marina|harbour|port/i, 'marina'],
  [/beach|shore/i, 'beach'],
  [/mountain|troodos|forest|\bpark\b/i, 'tree-cypress'],
  [/school|college|university/i, 'school'],
  [/hospital|clinic|pharmacy/i, 'health'],
  [/mall|shop|market/i, 'shop'],
  [/restaurant|dining|tavern|caf/i, 'dining'],
  [/parking|garage/i, 'parking'],
  [/bath/i, 'bath'],
  [/balcon|terrace|veranda/i, 'balcony'],
  [/bed/i, 'bed'],
  [/floor|storey|lift/i, 'floor'],
  [/sea|pool/i, 'sea'],
  [/sun|south/i, 'sun'],
]

/** Picks an icon from plain words, in every language ("Larnaca airport" → plane, "Covered parking" → parking). */
export function iconFor(text: string, fallback: IconName = 'pin'): IconName {
  const words = source(text)
  return KEYWORDS.find(([re]) => re.test(words))?.[1] ?? fallback
}
