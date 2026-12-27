// Site content. For now it lives in /content/*.json; the admin panel (cms/)
// stores the same shapes, so only this file changes when it goes live.
import pagesJson from '@content/pages.json'
import postsJson from '@content/posts.json'
import projectsJson from '@content/projects.json'
import residencesJson from '@content/residences.json'
import settingsJson from '@content/settings.json'
import twinSampleJson from '@content/twin-sample.json'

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
  /** The whole floor with this residence in full ink and its neighbour faded. */
  floorPlan: string | null
  /** Where it sits on the floor plan, left to right. */
  side?: 'left' | 'right'
  /** Mood picture for the residence page until real interiors are cleared. */
  mood?: string | null
  note?: string
}

export type Render = { image: string; caption: string; kind: 'exterior' | 'aerial' | 'interior'; layout?: string; room?: string }
/** The label every render carries (computer-generated, not a photograph). */
export const CGI = 'Computer-generated image, indicative only'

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
  brochure?: string | null
  twin?: Twin
  layouts?: Layout[]
  building?: { floors: number; perFloor: number; ground: string; roof: string; plansNote?: string }
  pins?: { x: number; y: number; title: string; text: string }[]
  /** kind "plan": a cleared drawing on warm paper, set beside the title instead of full-bleed. */
  architecture?: { title: string; text: string; caption: string; image?: string | null; kind?: 'plan' | 'render' }
  /** Renders once the owner clears them: exterior, aerial or interior (interior can name its layout and room).
   *  Every render is labelled as a computer-generated image wherever it shows. */
  renders?: Render[]
  /** Which Stega pieces the site shows for this project. Each stays off until Stega really serves it. */
  stegaShow?: StegaShow
  /** Key confirmed facts on a held picture; values count up. */
  glance?: { title: string; image: string; alt?: string; note?: string; facts: { k: string; v: number; unit?: string; note?: string }[]; link?: { href: string; label: string } }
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
  languages: string[]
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

export const settings = settingsJson as Settings
export const pages = pagesJson
export const projects = (projectsJson as Project[]).slice().sort((a, b) => a.number - b.number)
export const residences = residencesJson as Residence[]
export const twinSample = twinSampleJson as SampleUnit[]
export const posts = (postsJson as unknown as Post[]).slice().sort((a, b) => b.date.localeCompare(a.date))
/** posts that are real entries, not layout samples; the journal shows in menus only when there is one */
export const livePosts = posts.filter((p) => !p.sample)

export const announcedProjects = projects.filter((p) => p.announced)
export const featuredProject = projects.find((p) => p.featured && p.announced) ?? announcedProjects[0]
export const getProject = (slug: string) => announcedProjects.find((p) => p.slug === slug)
export const twinSampleOf = (slug: string) => twinSample.filter((r) => r.project === slug)

/** A residence joined with its project and layout, ready for cards and pages. */
export type Home = Residence & { id: string; p: Project; l: Layout }
export const homes: Home[] = residences.flatMap((r) => {
  const p = announcedProjects.find((x) => x.slug === r.project)
  const l = p?.layouts?.find((x) => x.key === r.layout)
  return p && l ? [{ ...r, id: `${r.project}-${r.code}`, p, l }] : []
})
export const homesOf = (slug: string) => homes.filter((h) => h.project === slug)
export const getHome = (id: string) => homes.find((h) => h.id === id)
export const floorWord = (f: number) => ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'][f] ?? `Floor ${f}`
export const priceText = (h: Residence) => (h.status === 'sold' ? 'Sold' : h.showPrice && h.price ? eur(h.price) : 'Price on request')
export const getPost = (slug: string) => posts.find((p) => p.slug === slug)

export const STAGE: Record<Project['stage'], string> = {
  planning: 'In planning',
  reserving: 'Now reserving',
  construction: 'Under construction',
  completed: 'Completed',
  soldout: 'Sold out',
}
export const CATEGORY: Record<Post['category'], string> = {
  construction: 'Construction',
  guide: 'Guide',
  buying: 'Buying',
  news: 'News',
}
export const STATUS: Record<string, string> = {
  available: 'Available',
  few: 'Few left',
  reserved: 'Reserved',
  sold: 'Sold',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const monthYear = (iso: string) => {
  const [y, m] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${y}`
}
export const longDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}
export const eur = (n: number) => '€' + Math.round(n).toLocaleString('en-GB')
export const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four']
export const inWords = (n: number) => words[n] ?? String(n)
