# Admin panel (parked)

The owner asked to finish the public site's design first and add the admin panel later.
This folder holds the Payload CMS setup drafted for that step, kept out of the build:

- `collections/`: Projects (with the 3D model tab), Residences, Journal, Enquiries, Media, Users.
- `globals/`: Home, Projects page, About, Living in Limassol, Buying in Cyprus, Contact, Privacy, Settings.
- `payload.config.ts`: D1 database + R2 storage on Cloudflare, English / Greek / Russian.
- `app/(payload)`: the admin routes, to move back to `src/app/` when the panel goes live.

The site's content lives in `content/*.json` with the same shape as these collections,
so switching the pages from the JSON files to Payload is a change in `src/lib/content.ts` only.

To bring it back: move `app/(payload)` into `src/app/`, restore the Payload dependencies
(`payload`, `@payloadcms/*`, `@opennextjs/cloudflare`, `graphql`), switch `next.config.ts`
from static export to `withPayload`, and deploy with OpenNext. This needs the Workers Paid plan.
