// The 3D tours: a home's rooms, each a 360° picture. The measures and the words are in content/tours.json, written there by
// scripts/tour.py from the delivered renders. A tour shows only while its `enabled` is true.
import toursJson from '../../content/tours.json'
import { homes, type Home } from './content'
import { localize, t } from './i18n'

/** ours: written here and not delivered, so scripts/tour.py leaves it alone. parking: a tag that opens the parking card, no note */
type Note = { at: number[]; title: string; text?: string; pic?: string; small?: string; ours?: boolean; parking?: boolean }
type RoomData = {
  id: string
  /** the room's name in the site's own words, as in its list of rooms */
  room: string
  /** the headline; the part between *stars* is set in italics */
  name: string
  short: string
  at: number[]
  eye?: number
  yaw: number
  /** where one looks first on an upright phone and on a wide screen, [yaw, pitch], and how much one sees, as an angle */
  tall?: number[]
  wide?: number[]
  /** a view outside the home: which of the tour's `floors` it stands on */
  on?: string
  /** where one stands on the plan, as parts of its width and height */
  plan?: number[]
  /** for a view outside the home: its own small label and small print */
  lab?: string[]
  fine?: string[]
  walks: (string | number)[][]
  notes: Note[]
}
type TourData = {
  project: string
  home: string
  enabled: boolean
  folder: string
  /** where the home's own thing hangs at its door: left, top and width, as parts of the door's width */
  thingAt?: number[]
  /** the plans: `home` is the home's own, the others are floors of the building. ratio: how wide the drawing is for its height */
  floors: Record<string, { title?: string; text?: string; ratio: number }>
  /** whose maps the surroundings are modelled from; their licence asks for this line */
  credit?: string
  /** the parking card (content/parking.json) can be opened in this tour */
  parking?: boolean
  rooms: RoomData[]
}

export type TourSpot =
  | { kind: 'walk'; to: string; label: string; at: number[] }
  | { kind: 'info'; at: number[]; lab: string[]; title: string; text: string }
  | { kind: 'park'; at: number[]; label: string }

/** A room as the viewer and the layer around it take it (src/tour). */
export type TourRoom = {
  id: string
  short: string
  /** [plain, italic] */
  name: [string, string]
  src: string
  small: string
  thumb: string
  x: number
  y: number
  eye?: number
  yaw: number
  tall?: number[]
  wide?: number[]
  /** the floor whose plan it stands on; nothing for the home's own */
  on?: string
  pt?: number[]
  lab?: string[]
  fine?: string[]
  spots: TourSpot[]
}
/** A plan in the tour: the home's own, or a floor of the building with a title. */
export type TourFloor = { id?: string; title?: string; text?: string; src: string; ratio: number }
export type Tour = {
  path: string
  home: Home
  /** from the ground up; the home's own has no id and no title */
  floors: TourFloor[]
  credit?: string
  parking?: boolean
  /** what one sees through the home's front door while it stands open */
  inside: string
  thingAt?: number[]
  rooms: (TourRoom & { room: string })[]
}

const split = (name: string): [string, string] => {
  const [a = '', b = ''] = name.split('*')
  return [a, b]
}
const note = (folder: string, n: Note) =>
  (n.text ?? '') +
  (n.pic ? `<img src="${folder}/${n.pic}.webp" alt="${n.title}">` : '') +
  (n.small ? `<small>${n.small}</small>` : '')

const tours: Tour[] = (localize(toursJson) as TourData[]).flatMap((d) => {
  const home = homes.find((h) => h.project === d.project && h.code === d.home)
  if (!d.enabled || !home) return []
  const called = new Map(d.rooms.map((r) => [r.id, r.room]))
  // the rooms count as they do on the home's own plan; views outside the home come after them
  const order = home.l.rooms.map(([name]) => name)
  const place = (r: RoomData) => (order.includes(r.room) ? order.indexOf(r.room) : order.length)
  return [
    {
      path: `/projects/${d.project}/tour/`,
      home,
      floors: Object.entries(d.floors).map(([id, f]): TourFloor => (id === 'home' ? { ...f, src: `${d.folder}/plan.png` } : { ...f, id, src: `${d.folder}/plan-${id}.png` })),
      credit: d.credit,
      parking: d.parking,
      inside: `${d.folder}/inside.webp`,
      thingAt: d.thingAt,
      rooms: [...d.rooms].sort((a, b) => place(a) - place(b)).map((r) => ({
        id: r.id,
        room: r.room,
        short: r.short,
        name: split(r.name),
        src: `${d.folder}/${r.id}.webp`,
        small: `${d.folder}/${r.id}-small.webp`,
        thumb: `${d.folder}/${r.id}-door.webp`,
        x: r.at[0],
        y: r.at[1],
        eye: r.eye,
        yaw: r.yaw,
        tall: r.tall,
        wide: r.wide,
        on: r.on,
        pt: r.plan,
        lab: r.lab,
        fine: r.fine,
        spots: [
          ...r.walks.map(([to, ...at]): TourSpot => ({ kind: 'walk', to: String(to), label: called.get(String(to)) ?? '', at: at.map(Number) })),
          ...r.notes.flatMap((n): TourSpot[] => {
            if (n.parking) return d.parking ? [{ kind: 'park', at: n.at, label: n.title }] : []
            return [{ kind: 'info', at: n.at, lab: [r.room], title: n.title, text: note(d.folder, n) }]
          }),
        ],
      })),
    },
  ]
})

export const tourOf = (project: string) => tours.find((x) => x.home.project === project)

/** What a home's page says about the tour, which shows one home of the building: that home, one with the same plan, or its mirror image. */
export function tourNote(x: Tour, h: Home): string {
  const code = x.home.code
  if (h.id === x.home.id) return ''
  return h.layout === x.home.layout
    ? t('The tour shows No. {code}, which has the same plan.', { code })
    : t('The tour shows No. {code}, the mirror image of this home.', { code })
}
