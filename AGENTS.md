EmDash starter kit: a client-neutral website on Astro + EmDash CMS, running on Cloudflare Workers, D1 and R2. Setup and deploy: README.md. Design system and motion: DESIGN.md.

## Where things go

- Client-specific values (name, domain, locale, routes, fixed slugs, fonts, interface text, Notion mapping, banned phrases): `site.config.mjs`. Nowhere else.
- Page copy and images: EmDash (`seed/seed.json` for a fresh site, the admin afterwards). Templates hold no visible text; they read the CMS or `site.config.mjs › ui`.
- Brand colours, radius, spacing: the tokens at the top of `src/styles/global.css`.
- New client from a clone: follow `.agents/skills/bootstrapping-client`. Moving a site to another Cloudflare account: `.agents/skills/migrating-to-client-cloudflare`.

## Done means

`pnpm check` passes. It runs the repo rules (scripts/check-rules.mjs) with their mutants, the unit tests, typecheck, the content-conservation property test with its mutants, and the build. There is no CI: run it before every push.

## Keep

- Every animation keeps its no-JS and `prefers-reduced-motion` path (DESIGN.md › Motion).
- `src/live.config.ts` is EmDash boilerplate: do not edit it.
- The starter stays in English and client-neutral; client work happens in the client's clone.

## Ask the owner first

Anything that changes live state: `wrangler deploy`, `emdash site import`, deleting content on a live site, changing Cloudflare secrets.
