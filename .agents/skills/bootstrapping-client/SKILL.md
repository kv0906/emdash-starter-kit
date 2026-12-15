---
name: bootstrapping-client
description: Turns a fresh clone or fork of this starter into a named client's site: identity, routes, language, brand tokens, fonts, art, seed content, optional modules. Use when starting a new client project from the starter.
---

# Start a client site from the starter

Work top to bottom. After each step run `pnpm check:rules` (one second) and look at the page in `pnpm dev`; run the full `pnpm check` (about a minute) at the end and before every push. Nothing here touches Cloudflare: provisioning and deploy are in README.md and need the owner's approval.

## 1. Collect before editing

Ask the owner for what you cannot derive: client name, production domain, site language, logo and brand colours, fonts (or "keep the defaults"), which pages and sections they need, whether the contact form goes to Notion, whether they want the quiz. Missing art or copy is not a blocker: keep the placeholders and list them in the handover note.

## 2. Identity

```sh
corepack enable pnpm   # Node.js 22.23.4 or later
pnpm install
pnpm init:client --name "Client Name" --url https://client.example   # optional: --slug client-name --locale vi
```

This sets the name, domain and locale in `site.config.mjs`, the Worker, D1 and R2 names in `wrangler.jsonc`, the package name, and the title and locale in the seed. It makes no remote calls. The D1 `database_id` stays a placeholder until the database is created.

## 3. Language and routes

- Translate `site.config.mjs › ui` (interface text) and the seed's copy, labels and menus. Templates hold no copy, so there is nothing to translate in `src/`.
- To translate a URL, change `site.config.mjs › routes` (and `pages` for the fixed slugs), then change the same paths in `seed/seed.json` (entry slugs, menus, button URLs). `pnpm check` names every seed link that still points at the old path.
- Add the client's script to `fonts.*.subsets` if the language needs one (for example `"vietnamese"`, already on).

## 4. Brand

Follow DESIGN.md. In order: colour tokens at the top of `src/styles/global.css` (keep `themeColor` in `site.config.mjs` equal to `--color-bg`), fonts in `site.config.mjs › fonts` plus the fallback faces, hero layers in `src/assets/hero/`, `src/assets/og-default.jpg`, `src/assets/promo.svg`, `public/favicon.svg`, and the pillar icons in `src/components/Pillars.astro`. Check text contrast (WCAG AA) after changing colours. Do not remove motion to save time: every animation already has a reduced-motion path.

## 5. Content model and seed

- Edit `seed/seed.json` for a fresh site: pages, sections, posts, team, services, stories, contact channels, form copy, menus. Replace `public/placeholders/*` or let editors upload images in the admin later.
- Sections a client does not need: remove them from the page's `sections` in the seed. Leave the block types and components in place; unused ones cost nothing.
- Brand voice: put phrases the client bans in `site.config.mjs › bannedPhrases`.
- Contact form fields are fixed in `src/routes/contact.astro` and `src/utils/inquiry.ts`; the Notion property names are in `site.config.mjs › inquiry.notion`.

## 6. Optional modules

`pnpm module:quiz` copies the quiz route, its tests and assets into the project, adds its collections to the seed and turns on `modules.quiz`. Rewrite its questions and results for the client in the seed (or the admin). Without it, the base has no quiz code.

## 7. Verify

```sh
pnpm check
pnpm dev   # first run creates .env, loads the seed and prints the site URL and a no-password admin link
```

Local state is in `.wrangler/`; delete it and restart `pnpm dev` to re-apply an edited seed. The toggle moves above the editor toolbar when you are signed in. Look at every page at 375px and 1280px, in each mode of the dev data toggle (worst case, empty, one item), and once with reduced motion. Then hand over with: what is still placeholder, which secrets the owner must create (README.md › Configuration), and that nothing has been deployed.
