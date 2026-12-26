# Renders and Stega pieces: what is ready and what turns each one on

Everything below is already built into the site and stays hidden until its picture or switch exists,
so nothing shows half-finished. (Owner's ask, 17 Dec 2026: plan for the 3D and interior renders, and for
everything Sol Marina will have on Stega: live map, the building in 3D on the map, nearby places and
reserving a home through Stega.)

## Renders (exterior, aerial, interior)

Only renders the owner has cleared. On 26 Dec 2026 the owner sent two Sol Marina renders for the site (corner view and
roof from above): they are placed as `01-exterior` and `02-aerial`. The owner cleared the 3D model on 27 Dec 2026; it is on the 3D page (`scripts/twin/README.md`).

| Where it shows | Filled by |
| --- | --- |
| Sol Marina hero arch (with the hotspot pins), labelled "Computer-generated image, indicative only" | `place-render.py ... --hero` (replaces the labelled mood picture) |
| "In pictures" strip on the project page, each render marked (CGI) and a note under the strip | any exterior, aerial or interior render |
| Residence page arch picture: the first interior render of that home's layout, labelled CGI | interior render with `--layout <key>` (or none: all homes) |
| "Inside No. 101" strip on the residence page, when a layout has two or more interiors | more interior renders |
| Architecture block (`architecture.kind: "render"`) | content edit in `content/projects.json` |
| At a glance picture | `glance.image`, with its label in `glance.note` (the aerial since 26 Dec) |
| Amenities window | `amenityViews`: per amenity, a render and the point to look at (`x`, `y` in %, `zoom`), or `null` for its icon |
| Arch window, chapters (mood pictures today) | can switch to an exterior render by editing the image path |

To place one: `python3 scripts/place-render.py sol-marina interior "Living room" render.jpg --layout a`
(kind: exterior, aerial or interior). It writes `public/media/renders/<project>/`, adds the entry to
`content/projects.json` `renders`, makes the smaller copies, and every place it shows carries the CGI label.

## Stega pieces

Per project in `content/projects.json` `stegaShow` (all `false` today). Links open Stega in a new tab
(Stega does not allow its pages to be framed). Each needs Stega to serve the page first.

| Switch | What the site shows | Stega must first |
| --- | --- | --- |
| `page` | "Sol Marina on Stega" in the Location section | publish the Sol Marina project page (`/listings/sol-marina`) |
| `map` | "The exact location on the live map, with the building in 3D" and "Schools, shops, beaches and clinics nearby" | project published with its location; nearby places curated and published (`poi_distances_enabled`); the 3D building on the map needs the model cleared |
| `homePages` | "This home on Stega" on each residence page | the 8 homes (codes 101 to 402) published |
| `tours` | "Walk through it in 3D" on each residence page | a published tour for each home (needs cleared model and interiors) |
| `finishes` | "Choose your finishes" | the finishes step for the homes |
| `reserve` | "Reserve this home", only while the home is available (live status) | Stega taking real reservations: sign-in, details, finishes, identity check and the reservation hold with payments out of test mode, hold amount set, counsel's words. Owner's word only, it is real money |

Already wired elsewhere:
- 3D digital twin (Stega's viewer with its Building and Map tabs): `content/stega.json` `twin: "stega"` and `embedId`, steps in `STEGA.md`. The owner cleared the Sol Marina model on 27 Dec 2026, so it now waits only on Stega. Once on, it shows in three places:
  - the 3D page (`/projects/sol-marina/explore/`) swaps our own 3D view (`twin.model`) for the twin beside the eight real homes with live status; picking a home in either one marks it in the other and in the address (`?r=101`), "book a viewing" inside the frame opens our own form for that home;
  - "The building in 3D" section on the Sol Marina page, before the payment plan;
  - "See No. 101 in the 3D building" on each residence page, opening the 3D page at that home.
  The site draws its own cover with an "Open the 3D view" button; nothing is fetched from Stega (not even its loader) until a visitor presses it, so the box is never blank and no address goes to Stega unasked.
- Enquiries into Stega's CRM and live home status: live since 16 Dec.
- Buyer services (lawyers, professionals, buying safely, residency, money) and "Verified by Stega": PR 5, owner merges.
- Land Registry data: never on this site.

## Asks for the Stega side (owner's Stega session; never changed from here)

1. Publish Sol Marina and its 8 homes with the location pin.
2. Curate and publish the nearby places.
3. Optional, better than a link out: a read-only nearby list in the CRM API (for example `GET /api/crm/v1/nearby?project=`, scope `units:read`), so this site can show the nearby places in its own design.
4. Optional: after a reservation is confirmed, a link back to the home on cavosol.com.cy.
5. After the model is cleared: the checked frame set and the embed for cavosol.com.cy (see `STEGA.md`).
