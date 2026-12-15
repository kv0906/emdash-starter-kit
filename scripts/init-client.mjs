#!/usr/bin/env node
/**
 * Turns a fresh clone of the starter into a client project: names the site, the Worker, the D1 database
 * and the R2 bucket. Only edits files in this checkout; it creates nothing on Cloudflare.
 *
 *   pnpm init:client --name "Acme Studio" --url https://acme.example [--slug acme-studio] [--locale en]
 *
 * Run it once, on a clean clone. Afterwards edit site.config.mjs by hand.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
	options: { name: { type: "string" }, url: { type: "string" }, slug: { type: "string" }, locale: { type: "string" } },
});
const usage = 'Usage: pnpm init:client --name "Acme Studio" --url https://acme.example [--slug acme-studio] [--locale en]';
if (!values.name || !values.url) {
	console.error(usage);
	process.exit(1);
}
const name = values.name.trim();
const url = new URL(values.url);
if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) {
	console.error(`--url must be a bare https origin, for example https://acme.example\n${usage}`);
	process.exit(1);
}
const slug = values.slug ?? name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Cloudflare Worker and R2 bucket names: lower-case letters, digits and hyphens.
if (!/^[a-z0-9][a-z0-9-]{1,50}[a-z0-9]$/.test(slug)) {
	console.error(`--slug "${slug}" must be 3–52 lower-case letters, digits or hyphens.`);
	process.exit(1);
}
const locale = values.locale ?? "en";

const root = new URL("..", import.meta.url);
function edit(file, replacements) {
	const path = new URL(file, root);
	let text = readFileSync(path, "utf8");
	for (const [from, to] of replacements) {
		if (!text.includes(from)) {
			console.error(`${file}: expected ${from} (already initialised? edit the file by hand instead).`);
			process.exit(1);
		}
		text = text.replaceAll(from, to);
	}
	writeFileSync(path, text);
	console.log(`updated ${file}`);
}
const json = (value) => JSON.stringify(value);

edit("site.config.mjs", [
	['name: "Starter Site"', `name: ${json(name)}`],
	['url: "https://example.com"', `url: ${json(url.origin)}`],
	['locale: "en"', `locale: ${json(locale)}`],
	['consentKey: "site-consent"', `consentKey: ${json(`${slug}-consent`)}`],
]);
edit("wrangler.jsonc", [
	['"name": "starter-site"', `"name": ${json(slug)}`],
	['"database_name": "starter-site"', `"database_name": ${json(slug)}`],
	['"bucket_name": "starter-site-media"', `"bucket_name": ${json(`${slug}-media`)}`],
]);
edit("package.json", [['"name": "emdash-starter-kit"', `"name": ${json(slug)}`]]);
edit("seed/seed.json", [
	['"title": "Starter Site"', `"title": ${json(name)}`],
	['"defaultLocale": "en"', `"defaultLocale": ${json(locale)}`],
	['"author_name": "Starter Team"', `"author_name": ${json(name)}`],
]);

console.log(`
Next:
  1. cp .env.example .env, then: npx emdash secrets generate
  2. Brand: colours and fonts in src/styles/global.css (top) and site.config.mjs; artwork in src/assets (DESIGN.md)
  3. Copy: seed/seed.json before the first run, the admin afterwards${locale === "en" ? "" : `; translate site.config.mjs › ui and routes to "${locale}"`}
  4. pnpm dev, then pnpm check
  5. Cloudflare resources and deploy: README.md › Deploy (wrangler d1 create ${slug}, wrangler r2 bucket create ${slug}-media)`);
