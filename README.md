# Cavo Sol website

Company site for Cavo Sol, Limassol. Next.js static export served by Cloudflare
Workers static assets, with one small Worker route for the enquiry form.

## Layout

- `content/*.json`: all site text, projects, residences and journal posts.
  `src/lib/content.ts` is the only file that reads them, so the admin panel can
  replace it later without touching pages.
- `src/app/`: pages. `site.css` is the base design; `more.css` holds the motion
  layer styling and later additions.
- `src/components/era.ts` + `Motion.tsx`: page transitions, loader, reveals,
  parallax, header colour switching, scroll rail, magnetic buttons, sliders.
- `src/components/ModelTwin.tsx` + `twin/sol.ts`: the 3D page
  (`/projects/<slug>/explore/`), the architect's model beside the real homes. How
  the model file is made: `scripts/twin/README.md`.
- `worker/index.ts`: `POST /api/enquire` saves to D1 (`enquiries` table) and
  emails the team once the `send_email` binding is switched on (needs the
  Workers Paid plan and Email Service onboarding; see `wrangler.jsonc`).
- `cms/`: the Payload admin panel, parked for a later stage. Not built.

## Commands

    pnpm install
    pnpm dev        # Next dev server, pages only
    pnpm build      # static site into out/
    pnpm start      # wrangler dev: out/ plus the enquiry Worker, local D1
    pnpm typecheck
    pnpm lint

Cloudflare Workers Builds: build command `pnpm run build`, deploy command
`npx wrangler deploy`.
