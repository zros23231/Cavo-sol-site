# Renders and Stega pieces: what is ready and what turns each one on

Everything below is already built into the site and stays hidden until its picture or switch exists,
so nothing shows half-finished. (Owner's ask, 17 Dec 2026: plan for the 3D and interior renders, and for
everything Sol Marina will have on Stega: live map, the building in 3D on the map, nearby places and
reserving a home through Stega.)

## Renders (exterior, aerial, interior)

Only renders the owner has cleared, each with its label wherever it shows. They live in `content/projects.json` `renders`, in the
order the project page shows them.

| Where it shows | Filled by |
| --- | --- |
| Sol Marina hero arch, and the arch on the projects page | `heroImage` with `heroCaption` (`place-render.py ... --hero`) |
| The tall frame on the start page, and the projects page on a phone | `heroTall`: the same view upright |
| "In pictures" on the project page, right after "At a glance": a row at one height, a press opens a picture large | every render |
| "Inside No. 101" on a home's page | the interior renders, unless `layout` or `homes` ties them to other homes; when they show another home (`rendersHome`), a line says so |
| "3D tour" under the large picture | `tour`: the place of the 3D tour the picture was taken in (`content/tours.json`) |
| Small print about what one sees outside | `outside`: `ai` (a picture made with AI) or `model` (modelled) |
| Architecture block (`architecture.kind: "render"`) | content edit |
| At a glance picture | `glance.image`, with its label in `glance.note` |
| Amenities window | `amenityViews`: per amenity, a render and the point to look at (`x`, `y` in %, `zoom`), or `null` for its icon |

To add one: `python3 scripts/place-render.py sol-marina interior "Living room" render.jpg --tour living --outside ai --homes 401,402`
(kind: exterior, aerial or interior). It writes `public/media/renders/<project>/`, adds the entry to `renders` and makes the
smaller copies. To replace one: write the new file under the old name and run `python3 scripts/img-variants.py`.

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
- 3D digital twin (Stega's viewer with its Building and Map tabs): `content/stega.json` `twin: "stega"` and `embedId`, steps in `STEGA.md`. Waits on the owner clearing the model. Once on, it shows in three places:
  - the 3D page (`/projects/sol-marina/explore/`) replaces the stand-in: the twin beside the eight real homes with live status; picking a home in either one marks it in the other and in the address (`?r=101`), "book a viewing" inside the frame opens our own form for that home; the page joins the sitemap;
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
