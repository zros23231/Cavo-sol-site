// Site content. For now it lives in /content/*.json; the admin panel (cms/)
// stores the same shapes, so only this file changes when it goes live.
import pagesJson from '@content/pages.json'
import projectsJson from '@content/projects.json'
import residencesJson from '@content/residences.json'
import settingsJson from '@content/settings.json'

import { LOCALE, localize, t, type Locale } from './i18n'

export type Status = 'available' | 'reserved' | 'sold'

/** A unit in the stand-in 3D explorer. Sample data only (content/twin-sample.json) until the real twin is cleared. */
export type SampleUnit = {
  code: string
  project: string
  floor: number
  slot: number
  type: string
  beds: number
  baths: number
  area: number
  terrace: number
  facing: string
  status: Status
  price: number
  showPrice: boolean
  floorPlan: string | null
  interior: string[]
  views: string[]
  tour: string | null
}

export type Point = [number, number]
export type Walk = { enter: Point[]; rooms: Point[][] }

/** A floor layout shared by several residences: rooms, sizes and the plan drawings. */
export type Layout = {
  key: string
  name: string
  beds: number
  baths: number
  /** Interior, m² (approximate). */
  area: number
  /** Balconies and terraces together, m². */
  balcony: number
  rooms: [string, number][]
  /** This residence alone. */
  plan: string | null
  /** The way to every room on that plan, for the walk (RoomWalk.tsx): points as fractions of the drawing's width and
   *  height, from the space just inside the front door to the room. `enter` comes in from the landing. */
  walk?: Walk
  /** The whole floor with this residence in full ink and its neighbour faded. */
  floorPlan: string | null
  /** Where it sits on the floor plan, left to right. */
  side?: 'left' | 'right'
  /** Mood picture for the residence page until real interiors are cleared. */
  mood?: string | null
  note?: string
}

export type Render = {
  image: string
  caption: string
  kind: 'exterior' | 'aerial' | 'interior'
  /** width and height of the file (scripts/place-render.py writes them): the row of pictures keeps each one's proportions */
  size?: [number, number]
  layout?: string
  /** the only homes whose pages show it, for what the others do not have: the round stair, the roof garden */
  homes?: string[]
  /** the home it shows, where that is not the one of `rendersHome`: this home's page puts it first and says so */
  shows?: string
  /** the view of the 3D tour that stands in the same place */
  tour?: string
  /** what one sees through the windows or beyond the balcony: a picture made with AI, or modelled */
  outside?: 'ai' | 'model'
}
/** The label every render carries (computer-generated, not a photograph). */
export const CGI = t('Computer-generated image, indicative only')

export type StegaShow = {
  /** Stega's public page for each home (the unit page). */
  homePages: boolean
  /** Walk through a home in 3D on Stega. */
  tours: boolean
  /** Choose finishes on Stega. */
  finishes: boolean
  /** Reserve a home through Stega (identity check and reservation hold). Owner's word only: real money. */
  reserve: boolean
  /** The project on Stega's live map with the building in 3D, and its nearby places. */
  map: boolean
  /** The project's own page on Stega. */
  page: boolean
}

/** A real residence for sale. Size and rooms come from its layout. */
export type Residence = {
  code: string
  project: string
  floor: number
  layout: string
  status: Status
  price: number | null
  showPrice: boolean
  pictures?: string[]
  stegaUnitId?: string
  /** The home's own front door: its window, frame, inner-line and leaf colours (pink, pine, lemon, leaf, sun, shell,
   *  white), how it stands (two leaves; "half", the lower half shut; "ajar", one leaf open) and the one thing that
   *  belongs to it (a picture in /media/doors/). */
  door?: { window: string; frame: string; line: string; leaf?: string; stand?: 'half' | 'ajar'; thing?: string }
}

export type Poi = { title: string; text: string; opens: string; pos: [number, number, number] }

export type Twin = {
  enabled: boolean
  model: string | null
  standIn: boolean
  latitude: number
  northAngle: number
  start: { angle: number; distance: number; tilt: number }
  pois: Poi[]
  sampleNote?: string
}

export type Project = {
  slug: string
  number: number
  name: string
  byline: string
  location: string
  stage: 'planning' | 'reserving' | 'construction' | 'completed' | 'soldout'
  featured: boolean
  announced: boolean
  emblem: string
  summary?: string
  statement?: string
  description?: string[]
  heroImage?: string | null
  /** Picture for the project card on Home and Projects (a mood image until real photography is cleared). */
  cardImage?: string | null
  /** The hero picture upright: for the tall frame on the start page, and for a phone. */
  heroTall?: string | null
  heroCaption?: string
  /** Labelled mood picture shown in the hero arch until a cleared render or aerial exists. */
  heroMood?: string | null
  heroMoodCaption?: string
  residencesCount?: number | null
  fromPrice?: number | null
  delivery?: string | null
  payment?: { deposit: number; months: number; note?: string }
  types?: { name: string; beds: string; size: string; status: string; image?: string | null; text?: string; href?: string }[]
  typesNote?: string
  amenities?: string[]
  amenitiesNote?: string
  /** Where on a cleared render each amenity shows (same order as amenities); null keeps its icon.
   *  x and y: the point looked at, in % of the picture; zoom: how close. */
  amenityViews?: ({ image: string; x: number; y: number; zoom: number } | null)[]
  mapImage?: string | null
  /** Rough position for the island map (longitude, latitude). */
  geo?: { lon: number; lat: number }
  mapCaption?: string
  gallery?: { image: string | null; caption: string }[]
  /** The finished PDF. Until it is set the page says that the brochure is still being made. */
  brochure?: string | null
  twin?: Twin
  layouts?: Layout[]
  building?: { floors: number; perFloor: number; ground: string; roof: string; plansNote?: string }
  pins?: { x: number; y: number; title: string; text: string }[]
  /** kind "plan": a cleared drawing on warm paper, set beside the title instead of full-bleed. */
  architecture?: { title: string; text: string; caption: string; image?: string | null; kind?: 'plan' | 'render' }
  /** Renders once the owner clears them: exterior, aerial or interior, in the order the project's page shows them.
   *  Every render is labelled as a computer-generated image wherever it shows. */
  renders?: Render[]
  /** The home the interior renders show: the pages of the others say so. */
  rendersHome?: string
  /** Which Stega pieces the site shows for this project. Each stays off until Stega really serves it. */
  stegaShow?: StegaShow
  /** Key confirmed facts on a held picture; values count up. */
  glance?: { title: string; image: string; /** the same view upright, for a phone */ tall?: string; alt?: string; note?: string; facts: { k: string; v: number; unit?: string; note?: string }[]; link?: { href: string; label: string } }
  /** The building cut open along its side street: words only, the drawing and the floors are in CutOpen.tsx. */
  cutOpen?: { title: string; text: string; note: string }
  /** The bells and the front doors. `fromStairs`: which home stands on the left and which on the right when one comes up the stairs. The stairs lie on the
   *  street side of the landing, so it is the other way round than on the plan and from the street. */
  landing?: { title: string; text: string; fromStairs?: NonNullable<Layout['side']>[] }
  seo?: { title?: string; description?: string }
}

export type Post = {
  slug: string
  title: string
  date: string
  category: 'construction' | 'guide' | 'buying' | 'news'
  excerpt: string
  cover: string | null
  /** The few points a reader in a hurry needs, shown before the text. */
  short?: string[]
  /** A string is a paragraph; the rest are a heading, a list or a small table.
   *  Text may hold links as [words](/page/ or https://…). */
  body: PostBlock[]
  /** Official pages and reading the entry was checked against, as [name, address]. */
  sources?: [string, string][]
  /** The day the facts were last checked. Update it whenever the text is checked again. */
  checked?: string
  /** Small print under the text, e.g. that this is not legal advice. */
  note?: string
  /** The question at the end; the button opens the enquiry form with msg typed in. */
  ask?: { text: string; label: string; msg: string }
  sample?: boolean
  /** The language the entry reads in on this page: English until every sentence of it is translated. */
  lang: Locale
}
export type PostBlock = string | { h: string } | { list: string[] } | { table: { caption: string; head: string[]; rows: string[][] } }

export type Settings = {
  company: string
  legalName: string
  city: string
  email: string
  phone: string | null
  whatsapp: string | null
  telegram: string | null
  address: string | null
  /** Link that opens the office on a map. */
  mapLink?: string
  hours: string | null
  /** The company's own profiles elsewhere (Instagram, LinkedIn...), as in the CMS: search engines read the links as "same as". */
  socials?: { label: string; url: string }[]
  /** The languages the site is built in; more than one shows the language switcher. English first. */
  languages: Locale[]
  replyTime: string
  /** Picture shown in the menu's arch per link (keys: explore, projects, about, limassol, buying, journal, contact). */
  menuPictures?: Record<string, string | null>
  /** Music picker on the header seal. A track plays from a Spotify link (spotify) or a
   *  licensed file of our own (src); tracks with neither are not shown. */
  music?: { label: string; note?: string; tracks: Track[] }
  /** false until launch: every page says noindex */
  indexing?: boolean
  /** Said with the Cyprus hour in the footer and the menu. */
  greetings?: { morning: string; evening: string; night: string }
  /** Words of the scroll lift: its two call buttons, the top and bottom floor letters, the back-to-top label. */
  lift?: { down: string; up: string; roof: string; ground: string; top: string }
  /** The browser tab's title while the visitor is on another tab. */
  away?: string
  /** One-tap sentences in the enquiry form. */
  quick?: { label: string; text: string }[]
}
export type Track = {
  title: string
  artist?: string
  year?: number
  note?: string
  /** Spotify song link (Share > Copy song link) or spotify:track:… URI. */
  spotify?: string | null
  /** Path to a licensed recording we host, e.g. /media/music/syrtos.mp3. */
  src?: string | null
  credit?: string
}
export const playable = (t: Track) => Boolean(t.src || t.spotify)

export const settings = localize(settingsJson) as Settings
export const pages = localize(pagesJson)
export const projects = (localize(projectsJson) as Project[]).slice().sort((a, b) => a.number - b.number)
export const residences = residencesJson as Residence[]

export const announcedProjects = projects.filter((p) => p.announced)
export const featuredProject = projects.find((p) => p.featured && p.announced) ?? announcedProjects[0]
export const getProject = (slug: string) => announcedProjects.find((p) => p.slug === slug)

/** A residence joined with its project and layout, ready for cards and pages. */
export type Home = Residence & { id: string; p: Project; l: Layout }
export const homes: Home[] = residences.flatMap((r) => {
  const p = announcedProjects.find((x) => x.slug === r.project)
  const l = p?.layouts?.find((x) => x.key === r.layout)
  return p && l ? [{ ...r, id: `${r.project}-${r.code}`, p, l }] : []
})
export const homesOf = (slug: string) => homes.filter((h) => h.project === slug)
export const getHome = (id: string) => homes.find((h) => h.id === id)
const FLOORS = ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth']
/** "First", for a list; in a sentence use onFloor(). */
export const floorWord = (f: number) => (FLOORS[f] ? t(FLOORS[f]) : t('Floor {n}', { n: f }))
/** "First floor" */
export const floorName = (f: number) => t('{floor} floor', { floor: floorWord(f), n: f })
/** "on the first floor", to sit inside a sentence */
export const onFloor = (f: number) => t('on the {floor} floor', { floor: floorWord(f).toLowerCase(), n: f })
/** "2 bed / 89 m²" */
export const bedsArea = (beds: number, area: number) => t('{n} bed / {area} m²', { n: beds, area })
export const sqm = (n: number) => t('{n} m²', { n })
export const priceText = (h: Residence) => (h.status === 'sold' ? t('Sold') : h.showPrice && h.price ? eur(h.price) : t('Price: contact us'))
/** The same where the word "Price" already stands beside or above it. */
export const priceAlone = (h: Residence) => (h.status !== 'sold' && !(h.showPrice && h.price) ? t('Contact us') : priceText(h))

export const STAGE: Record<Project['stage'], string> = {
  planning: t('In planning'),
  reserving: t('Now reserving'),
  construction: t('Under construction'),
  completed: t('Completed'),
  soldout: t('Sold out'),
}
export const CATEGORY: Record<Post['category'], string> = {
  construction: t('Construction'),
  guide: t('Guide'),
  buying: t('Buying'),
  news: t('News'),
}
export const STATUS: Record<string, string> = {
  available: t('Available'),
  few: t('Few left'),
  reserved: t('Reserved'),
  sold: t('Sold'),
}

/** Latin digits everywhere: prices, plans and counters are drawn in them. */
const TAG = { en: 'en-GB', el: 'el-GR', ru: 'ru-RU', ar: 'ar-EG-u-nu-latn' }[LOCALE]
const day = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(TAG, { ...o, timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T12:00:00Z`)).replace('Sept', 'Sep')
export const monthYear = (iso: string) => day(iso, { month: 'short', year: 'numeric' })
export const longDate = (iso: string) => day(iso, { day: 'numeric', month: 'short', year: 'numeric' })
/** The visitor's own day, for the front of an envelope. */
export const today = () => new Intl.DateTimeFormat(TAG, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
const euros = new Intl.NumberFormat(TAG, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
export const eur = (n: number) => euros.format(Math.round(n))
export const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four']
/** A small number spelt out in English; other languages keep the figure, whose word would change with its noun. */
export const inWords = (n: number) => (LOCALE === 'en' ? words[n] : undefined) ?? String(n)
