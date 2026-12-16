# Cavo Sol on Stega

Stega is Cavo Sol's own platform and its technology partner. Cavo Sol is a developer company inside Stega
(slug `cavo-sol`, CRM workspace already open there). This site stays the public face; Stega holds the homes,
the CRM and the 3D digital twin. Everything below is OFF until the steps at the end are done.

## What is wired

| Piece | How | Off until |
| --- | --- | --- |
| Enquiries into Stega's CRM | `worker/index.ts`: after the D1 save, `POST <stega>/api/crm/v1/leads` with the visitor's consent words (`src/lib/consent.ts`), project and home ids, UTM. Idempotency-Key = enquiry id. Result logged in D1 table `stega_leads`. | `STEGA_API_BASE` and `STEGA_API_KEY` are set |
| Live home status | `GET /api/homes?project=sol-marina` returns `{homes: {"101": {status, changedAt}}}` from `<stega>/api/crm/v1/units`, published homes only, cached 60 s. No prices. | the secrets, plus ids in `content/stega.json` |
| 3D digital twin | `src/components/StegaTwin.tsx` loads `<stega>/v1/loader.js` and Stega's frame for the project's embed id. Click to load (nothing goes to Stega before). Talks to the page by home code. Prices never in the frame. | `content/stega.json`: `origin`, the project's `embedId`, and `twin: "stega"` (owner clears the model first) |
| "Powered by" credit | `src/components/StegaMark.tsx`: the stega / στέγη logo (outlined, from Stega's `packages/design-tokens/wordmark.svg`), links to Stega | `origin` set (shows the logo without a link before) |
| Linking homes | `scripts/stega-sync.mjs` writes Stega's project id and unit ids into `content/stega.json` by residence code | run once by hand with the key |

## Switch-on steps (owner's word; done in Stega or Cloudflare, never from code)

1. Stega: turn on `crm_api_enabled`; create an API key for Cavo Sol with scopes `leads:write` and `units:read` (CRM settings, API).
2. Cloudflare: `npx wrangler secret put STEGA_API_KEY` and add `STEGA_API_BASE` (Stega's https origin) to `vars`.
3. Stega: publish the Sol Marina homes; then `STEGA_API_BASE=... STEGA_API_KEY=... node scripts/stega-sync.mjs sol-marina` and commit `content/stega.json`.
4. 3D twin (only after the owner clears the model): in Stega turn on `interactive_viewer_fluid_enabled`, `interactive_viewer_project_enabled`,
   `interactive_viewer_embed_enabled`, `embed_enabled` (and `embed_unit_messages_enabled` for the home-picked messages), set `viewer_bundle_base`,
   publish a checked frame set for Sol Marina, create the embed with origins `https://cavosol.com.cy`, `https://www.cavosol.com.cy` and the
   workers.dev preview origin, brand "Sol Marina by Cavo Sol", "Powered by" on. Put the embed id and Stega's origin in `content/stega.json`
   and set `twin` to `"stega"`.

Never put the API key in a file. Never show a price inside the Stega frame.
