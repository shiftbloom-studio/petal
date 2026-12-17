# CLAUDE.md

Petal is a free, open-source Twitch chat overlay for OBS (7TV, BTTV, FFZ emotes, badges, name
paints). Live at https://petal.shiftbloom.studio. **Production-critical**: change only what the
task needs and keep the deployed behaviour stable.

## Stack

- SolidJS + SolidStart 2 (Vite 8, Nitro) on Cloudflare Workers; Durable Objects (chat relay),
  Workers KV (gateway cache), Analytics Engine (counters only), rate-limit bindings.
- TypeScript 7, Biome (lint + format), `node --test` for tests. Node 26+ (`.node-version`),
  pnpm at the version in `packageManager`.

## Layout

- `src/routes/` pages: start page, `/chat/<channel>` overlay, imprint/privacy (+ German variants).
- `src/components/`, `src/lib/` client code: `lib/chat` (IRC, transport, session, providers),
  `lib/overlay` (options in the link), `lib/seo` (start page copy in `site.ts`), `lib/theme`.
- `src/worker/` Workers runtime: `relay/` (ChatHub Durable Object), `gateway/` (emote/badge data
  and cache), `api.ts`, `entry.ts`. Type-checked separately (`tsconfig.worker.json`, no DOM).
- `test/` offline unit tests; `scripts/` fonts, SEO files, OG images, `e2e/` manual suites.
- `docs/` ARCHITECTURE, CONTRIBUTING, DEPLOYMENT, SEO. `wrangler.jsonc` is the Worker config.

## Commands

```bash
pnpm install
pnpm dev            # dev server on plain Node; /api/ answers 503, overlay connects directly
pnpm check          # typecheck + lint + test: run before pushing
pnpm typecheck | lint | format | test
pnpm build          # production build into .output/
pnpm seo            # rewrite public/llms.txt, llms-full.txt, sitemap.xml
pnpm og             # render OG images, then seo
node --import ./test/register.ts --test test/bots.test.ts   # one test file
```

CI additionally runs `biome ci` and a production build. Deployment is by Cloudflare Workers
Builds (`pnpm build:cloudflare`), not by CI. See `docs/DEPLOYMENT.md`.

## Conventions

- Conventional Commits (`feat`, `fix`, `docs`, `chore`, `test`), squash merge, English in code,
  commits and docs. Biome style: four spaces (two in JSON), 100 columns.
- Dark mode is derived by Dark Reader: change light tokens in `src/brand.css`, never hand-write
  dark styles.
- Keep fonts, scripts and images self-hosted; no cookies or visitor analytics.

## Gotchas

- Chat text and user names must never reach a log, counter, KV or Durable Object storage.
- Adding a service/host, browser storage, or changing what is held, cached, counted or logged
  requires updating the privacy pages (`src/routes/privacy.tsx`, `datenschutz.tsx`) and
  `src/components/legal/OverlayServices.tsx` in the same change.
- Imprint data comes from `VITE_OPERATOR_*` build variables (`.env.example`); never commit real
  values. `build:cloudflare` fails when required ones are missing.
- `wrangler.jsonc`: do not add `env` blocks or a trailing comma; append migrations, never edit
  them; `workers_dev` and `preview_urls` stay `false`; Worker name must stay `petal`.
- Overlay URLs live in streamers' OBS scenes: keep `/chat/<channel>` and existing parameters
  working. Unknown parameter values fall back to defaults.
- The bot check can blank an overlay on a false positive: add user agents to `test/bots.test.ts`.
- Fontshare fonts download on first `dev`/`build` into a git-ignored folder (license).
