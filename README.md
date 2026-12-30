# Cavo Sol website

Company site for Cavo Sol, Limassol. Next.js static export served by Cloudflare
Workers static assets, with one small Worker route for the enquiry form.

## Layout

- `content/*.json`: all site text, projects, residences and journal posts.
  `src/lib/content.ts` is the only file that reads them, so the admin panel can
  replace it later without touching pages.
- Journal: `content/posts.json`. Each entry lists its sources and a `checked` date; the buying entries quote rules that
  change, so check them again and move the date. Covers: `scripts/journal-covers.py`, then `img-variants.py` and `og-cards.cjs journal-`.
- `src/app/`: pages. `site.css` is the base design; `more.css` holds the motion
  layer styling and later additions.
- `src/components/era.ts` + `Motion.tsx`: page transitions, loader, reveals,
  parallax, header colour switching, scroll rail, magnetic buttons, sliders.
- `src/components/Explorer.tsx` + `twin/scene.ts`: the 3D residence selector
  (`/projects/<slug>/explore/`). Stand-in model until the real one is cleared.
- `worker/index.ts`: `POST /api/enquire` saves to D1 (`enquiries` table),
  emails the team (`send_email` in `wrangler.jsonc`) and passes the enquiry on
  to Stega (`STEGA.md`). Once an hour it sends again what did not go through.
- `cms/`: the Payload admin panel, parked for a later stage. Not built.

## Languages

English is written in the code and in `content/*.json`; Greek, Russian and Arabic
live in `content/i18n/{el,ru,ar}.json`, keyed by the English sentence.

- `pnpm build` builds the site once per language: English at `/`, the others at
  `/el/`, `/ru/`, `/ar/`.
- Wrap every new sentence in `t('...')` and every internal link in `u('/...')`
  (`src/lib/i18n.ts`). Text in `content/*.json` is translated as it is read.
- After changing words run `pnpm i18n:check`: it lists sentences without a
  translation and translations nobody uses. A missing one shows in English.
- Arabic is mirrored by rtlcss in `postcss.config.mjs`. Write CSS for left to
  right; wrap what must not flip in `/*rtl:begin:ignore*/ ... /*rtl:end:ignore*/`.
- Typefaces per language: `src/fonts/`. Per-language adjustments: `src/app/i18n.css`.
- Journal articles have their own files, `content/i18n/journal/{el,ru,ar}.json`. An
  article shows in a language once every sentence of it is translated there; until
  then the whole article stays in English and the page says so.
- Form values are always posted in English.

## Commands

    pnpm install
    pnpm dev        # Next dev server, pages only
    pnpm build      # static site into out/
    pnpm start      # wrangler dev: out/ plus the enquiry Worker, local D1
    pnpm typecheck
    pnpm lint

Cloudflare Workers Builds: build command `pnpm run build`, deploy command
`npx wrangler deploy`.
