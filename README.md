# EmDash starter kit

A client-neutral website to clone or fork for each new client: Astro + [EmDash](https://emdashcms.com) CMS, running entirely on Cloudflare (Workers, D1, R2). Editors manage pages, sections, posts, menus and form copy in the admin; layout, motion and design live in code.

## What is in the box

- CMS-driven pages with reorderable sections: text + image, quote band, call to action, team, services, stories on a timeline, pillars, promo card, explore links, latest posts.
- Blog with search, topics, pagination and related posts.
- Contact form with Cloudflare Turnstile and delivery to Notion (falls back to a draft in the visitor's browser when not configured).
- SEO metadata, sitemap, CDN caching, cookie consent with optional Cloudflare Web Analytics.
- Motion: scroll reveal, layered parallax hero, self-drawing SVG strokes, scroll-filled timeline, word-by-word quotes, all with reduced-motion and no-JS paths. See [DESIGN.md](DESIGN.md).
- Optional quiz module (`pnpm module:quiz`), off by default.
- `pnpm check`: repo rules with mutants, unit tests, typecheck, a content-conservation property test with mutants, and the build.
- Agent skills in `.agents/skills`: `bootstrapping-client` and `migrating-to-client-cloudflare`.

## Start a client project

Needs Node.js 22.23.4 or later. pnpm comes with it through Corepack.

Fork or clone this repository into the client's repository, then:

```bash
corepack enable pnpm
pnpm install
pnpm init:client --name "Acme Studio" --url https://acme.example   # optional: --slug acme-studio --locale en
pnpm dev
```

Open the URL that `pnpm dev` prints. The first run creates `.env`, loads the demo content from `seed/seed.json` and prints an admin link that needs no password. That is the whole setup; nothing touches Cloudflare.

`init:client` sets the site name, domain and locale in `site.config.mjs`, the Worker, D1 and R2 names in `wrangler.jsonc`, the package name, and the title in the seed. It makes no remote calls.

Then edit by hand, in this order:

| What | Where |
| --- | --- |
| Routes, fixed slugs, fonts, interface text, Notion property names, banned phrases | `site.config.mjs` |
| Colours, radius, spacing | tokens at the top of `src/styles/global.css` |
| Hero layers, share image, promo art, favicon | `src/assets/`, `public/favicon.svg` |
| Pages, posts, menus, team, services, stories, form copy | `seed/seed.json` (fresh site) or the admin |
| Placeholder images | `public/placeholders/` |

The starter is in English. To translate, change `site.config.mjs › locale`, `ui` and `routes`, and the copy and links in the seed; `pnpm check` lists seed links that still point at an old route.

## Run locally

`pnpm dev` serves the site on the port it prints (4321 unless that port is taken) and the admin at `/_emdash/admin`.

- First run, automatic: `.env` is created from `.env.example` with a new `EMDASH_ENCRYPTION_KEY`, the seed is loaded, and a dev admin is created. To do it by hand: `cp .env.example .env`, `npx emdash secrets generate --write=.env --force`, then open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`.
- Sign in to the admin in development with `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`. Production uses passkeys.
- The pieces of `pnpm check` run separately while you iterate: `pnpm check:rules` (1 s), `pnpm typecheck`, `pnpm build`. Run the full `pnpm check` (about a minute) before every push.
- Local data is in `.wrangler/`. Delete it and restart `pnpm dev` to start over, for example after editing the seed.
- The toggle at the bottom of every page in development swaps real content for stress fixtures (`?data=worst|empty|one`) to check layouts against long, missing and single-item content.

## What editors can change in the admin

| Collection | Used for | URL |
| --- | --- | --- |
| Pages (`pages`) | Title, lead, cover, body and ordered sections of each page. The `template` field picks Standard, Team, Timeline or Layered hero | `/` (slug `home`) and `/{slug}` |
| Posts (`posts`) | Blog, grouped by topic | `/blog/{slug}` |
| Shared blocks (`blocks`) | Header button, closing call to action, pillars, promo, cookie banner, 404 and other text reused across pages | |
| Team, Services, Stories | The cards behind the matching sections | |
| Contact channels (`contacts`) | Links in the footer and on the contact page | |
| Form (`forms`) | Labels and messages of the contact form | `/contact` |

Every entry has drafts, revision history, preview and SEO fields. Menus (`primary`, `footer`, `explore`) are edited in the admin too. Entries that templates read by slug cannot be renamed (`src/utils/content-slugs.ts`).

## Contact form

`/contact` posts to `src/pages/api/inquiry.ts`: validation, honeypot, Cloudflare Turnstile, then one page in a Notion data source. The data source needs these properties (names are configurable in `site.config.mjs › inquiry.notion`):

| Property | Type |
| --- | --- |
| Name | Title |
| Email | Email |
| Phone | Phone |
| Company | Text |
| Message | Text |
| Consent | Checkbox |

Create a Notion integration, share the data source with it, and set `NOTION_TOKEN` and `NOTION_DATA_SOURCE_ID`. Without Notion or Turnstile configuration the form only builds a draft in the visitor's browser; the site sends and stores nothing.

## Configuration

| Name | Kind | Notes |
| --- | --- | --- |
| `EMDASH_ENCRYPTION_KEY` | secret | `npx emdash secrets generate` |
| `TURNSTILE_SECRET_KEY` | secret | Defaults to Cloudflare's test key |
| `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID` | secret | See Contact form |
| `TURNSTILE_SITE_KEY` | var (`wrangler.jsonc`) | Defaults to the test key |
| `CF_ANALYTICS_TOKEN` | var (`wrangler.jsonc`) | Cloudflare Web Analytics. Empty: no analytics and no cookie banner |

Local: put secrets in `.env`. Production: `npx wrangler secret put <NAME>`. After editing `wrangler.jsonc`, run `pnpm exec wrangler types`.

## Optional modules

`pnpm module:quiz` copies the quiz from `modules/quiz` into the project (route `/quiz`, scoring, tests, illustrations), adds its three collections and default content to the seed, links the home promo card to it and sets `modules.quiz` in `site.config.mjs`. Run it before the first setup, or on an existing site create the collections in the admin.

## Deploy

1. The Cloudflare account needs the Workers Paid plan.
2. `npx wrangler d1 create <name>` and `npx wrangler r2 bucket create <name>-media`, using the names in `wrangler.jsonc`. Replace the placeholder `database_id` (all zeros) with the new ID.
3. Set the secrets above and the real Turnstile keys.
4. `pnpm check`, then `pnpm deploy`, then attach the domain.
5. Open `/_emdash/admin/setup` and create the admin account with a passkey. Setup loads the schema, menus and copy from `seed/seed.json`. Seed images are the files in `public/placeholders`, served by the Worker; editors replace them by uploading to the media library.

To move a finished site, with its uploaded media, to another Cloudflare account, follow `.agents/skills/migrating-to-client-cloudflare`.

To save edited content back into the seed: `npx emdash export-seed -d <local D1 .sqlite file> --with-content=all > seed/seed.json`.
