---
name: migrating-to-client-cloudflare
description: Moves a site built on this starter to another Cloudflare account with its content and media (D1, R2, Worker, secrets, domain). Use for a client handover, a staging-to-production move, or rehearsing a restore.
---

# Move the site to another Cloudflare account

Reproduce the approved release with its content and media. Default to an isolated local rehearsal. Set `SKILL_DIR=.agents/skills/migrating-to-client-cloudflare` from the repository root.

What lives where: Astro components, static art, fonts and motion are in Git. Editorial data and uploaded media are in the source site's D1 and R2, and travel in a `.emdash` archive. `seed/seed.json` supplies the setup schema and placeholder copy; it cannot restore image bytes.

## Identify the release

1. Compare the checkout, untracked files, remote revision and latest editorial edits. If they differ, reconcile them with the owner before choosing a release. Record the source commit and archive SHA-256 together in the private handover record. Keep exports private, outside Git and public assets.
2. Export the source with its scoped `EMDASH_TOKEN`: `pnpm exec emdash site export -u "$SOURCE" -o "$ARCHIVE"`. Clear source credentials before connecting to the destination. Check for newer edits again before switching traffic.
3. In a clean copy install with `pnpm install --frozen-lockfile` and run `pnpm check`. From the project root run `python3 "$SKILL_DIR/scripts/check.py" "$ARCHIVE"`. It verifies the archive's hashes, that every collection, field and block type in `seed/seed.json` exists in the archive, and that the home page (`site.config.mjs › pages.home`) is published. If the export lacks newer fields, add them on a disposable copy and re-export. Never replace newer edits with seed content.

## Rehearse before provisioning

Start Astro on loopback in a separate copy with fresh local D1 and R2 state, no remote bindings, no live integrations and no public tunnel. Follow the setup and import below locally first. Use a local admin session or a temporary local token. Never enable a development auth bypass on a deployed Worker.

## Provision only the approved destination

Get explicit approval for the named account, cost, resources, deployment, secret changes and import before remote writes. DNS cutover is a separate decision. Confirm the client controls billing and the domain. Check the active Cloudflare identity and pin `CLOUDFLARE_ACCOUNT_ID` for Wrangler. A connected MCP does not sign in Wrangler. Stop on an account mismatch.

1. Verify the Workers plan and bundle limits (the starter expects Workers Paid), R2 activation and permissions. Inventory the target first. Create a fresh D1 database and R2 bucket with `pnpm exec wrangler d1 create "$DB_NAME"` and `pnpm exec wrangler r2 bucket create "$BUCKET"`. Never clear an existing site to make an import fit.
2. In the isolated release set the Worker name, database ID and name, and bucket in `wrangler.jsonc`, and the domain in `site.config.mjs › url`. Preserve `DB`, `MEDIA`, `EMDASH_ROOMS`, `EmDashRoom`, cron and adapter-generated bindings. Check the built config for old IDs. Check robots, canonical URLs, redirects and CMS links for old hosts. Run `pnpm exec wrangler types`, `pnpm check` and `pnpm exec wrangler deploy --dry-run`.
3. Protect setup and all alternate hostnames before exposing the Worker. Keep staging noindex. Use secure secret entry for a fresh `EMDASH_ENCRYPTION_KEY` and client-owned `TURNSTILE_SECRET_KEY`, `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID`. Set the real `TURNSTILE_SITE_KEY` and the approved `CF_ANALYTICS_TOKEN` in vars. The Notion data source needs the properties named in `site.config.mjs › inquiry.notion`. Treat draft-only inquiries as pending. Never copy sessions or log tokens.
4. Deploy with `pnpm deploy` to the verified account. Have the client enroll their passkey at `/_emdash/admin/setup` on the intended admin origin. Plan hostname access before enrollment because passkeys are domain-bound. Keep setup restricted until ownership is confirmed.

## Restore once per empty target

Choose schema only during setup (sample content off, `includeContent: false`). Verify no entries exist. If setup seeded entries, use a fresh isolated target instead of deleting data. Obtain a short-lived destination `EMDASH_TOKEN` securely. Check the pinned CLI help; the commands below use EmDash 1.7. Set `TARGET` to the destination origin and `PLAN` to a private file. Analysis uploads data, so it also needs approval on remote targets.

```sh
pnpm exec emdash site import "$ARCHIVE" -u "$TARGET" --analyze --json > "$PLAN"
jq '{executable, blockers, warnings}' "$PLAN"
```

Resolve blockers and inspect external media warnings. Confirm the same target, archive hash and reviewed plan before applying:

```sh
DIGEST=$(jq -er 'select(.executable == true) | .planDigest | strings | select(length > 0)' "$PLAN") &&
pnpm exec emdash site import "$ARCHIVE" -u "$TARGET" --plan "$DIGEST" --confirm --json
```

Require `receipt.verification` to be `verified`. If interrupted, inspect `site import status` and `receipt` for that operation ID before `resume`. Abandoning does not undo writes. Never blindly reimport.

## Prove the handover

Run `python3 "$SKILL_DIR/scripts/check.py" "$ARCHIVE" --origin "$TARGET"`: every published page and post answers 200 with a title and an H1, every same-origin image loads, and a missing path answers 404. Compare entry, menu and media counts with a fresh export of the destination. Inspect external media and responsive image variants separately. Verify on mobile and desktop: navigation, page block order, article links, enabled modules (quiz results), reduced motion, metadata, sitemap and consent. On staging, edit and preview a draft, upload an image and verify it renders. Test a synthetic inquiry only with permission and verify delivery in Notion.

Before cutover record old DNS, Worker version and data backups. Freeze edits or reconcile the final delta. After approval switch traffic, verify TLS, canonical host, production indexing and admin login, then repeat the checks. On failure restore routing and preserve both data sets for reconciliation. Revoke temporary tokens. Give the owner the site and admin links, release and archive location, checks passed and outstanding integrations.
