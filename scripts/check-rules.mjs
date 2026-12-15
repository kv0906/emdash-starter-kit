#!/usr/bin/env node
/**
 * Repo rules, checked by code instead of written as prose in AGENTS.md.
 * Each failure names the fix. Run: pnpm check:rules
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import site from "../site.config.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const walk = (dir) =>
	readdirSync(join(root, dir), { withFileTypes: true }).flatMap((d) =>
		d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)],
	);
const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

const src = walk("src").filter((f) => /\.(astro|ts|tsx|mjs)$/.test(f));
const astro = src.filter((f) => f.endsWith(".astro"));
/** Code without comments, so rules apply to what runs. */
const code = (text) =>
	text
		.replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
		.replace(/\/\*[\s\S]*?\*\//g, "")
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

// 1. Every page is server-rendered: CMS content changes without a rebuild.
if (!/output:\s*["']server["']/.test(read("astro.config.mjs")))
	fail("astro.config.mjs", 'set output: "server"; EmDash content must render per request.');
for (const f of src.filter((f) => /^src\/(pages|routes)\//.test(f)))
	if (/getStaticPaths/.test(code(read(f))))
		fail(f, "remove getStaticPaths(); pages are server-rendered and read EmDash per request.");

// 2. src/live.config.ts is EmDash loader boilerplate.
const LIVE_CONFIG_SHA = "bdaed9fd375339d5eb69cc015499d8b6d4aefcdd50049212c49a5ca22d1ce0de";
if (createHash("sha256").update(read("src/live.config.ts")).digest("hex") !== LIVE_CONFIG_SHA)
	fail("src/live.config.ts", "restore the EmDash loader boilerplate; this file must not change.");

// 3. Content queries in .astro files report cache hints, and use the WithCacheHint variants.
for (const f of astro) {
	const c = code(read(f));
	const bare = c.match(/\b(getSiteSettings|getMenu|getTaxonomyTerms|getWidgetArea)\(/);
	if (bare) fail(f, `use ${bare[1]}WithCacheHint() and pass its cacheHint to Astro.cache.set().`);
	if (/\b(getEmDashCollection|getEmDashEntry|\w+WithCacheHint)\(/.test(c) && !/Astro\.cache\.set\(/.test(c))
		fail(f, "pass each query's cacheHint to Astro.cache.set() (guard with Astro.cache?.enabled).");
}

// 4. Taxonomy names must be the seed's taxonomy "name" ("category", not "categories").
const seed = JSON.parse(read("seed/seed.json"));
const taxonomies = new Set((seed.taxonomies ?? []).map((t) => t.name));
for (const f of src) {
	const c = code(read(f));
	const names = [
		...c.matchAll(/\bdata\.terms\??\.(\w+)/g),
		...c.matchAll(/\b(?:getTaxonomyTerms\w*|getTerm|getTaxonomyDef|getEntriesByTerm)\(\s*["'`]([^"'`]+)/g),
		...c.matchAll(/\bgetEntryTerms\([^,]+,[^,]+,\s*["'`]([^"'`]+)/g),
	].map((m) => m[1]);
	for (const n of names)
		if (!taxonomies.has(n)) fail(f, `taxonomy "${n}" is not in seed/seed.json; use one of: ${[...taxonomies].join(", ")}.`);
}

// 5. CMS images render through <Image image={...}> from "emdash/ui" (it handles srcset and alt).
for (const f of astro)
	if (/<img\b[^>]*\bsrc=\{[^}]*\.data\./.test(code(read(f))))
		fail(f, 'render CMS image fields with <Image image={entry.data.field} /> from "emdash/ui", not <img>.');

// 6. Brand voice: phrases the client never wants on the site (site.config.mjs › bannedPhrases), in code and seed.
const BANNED = site.bannedPhrases.map((phrase) => phrase.toLowerCase());
for (const f of [...src, ...walk("seed").filter((f) => f.endsWith(".json"))]) {
	const text = read(f).toLowerCase();
	for (const w of BANNED) if (text.includes(w)) fail(f, `remove "${w}"; site.config.mjs lists it under bannedPhrases.`);
}

// 7. Page copy lives in EmDash, and UI chrome (aria-labels, pagination) in site.config.mjs › ui, so a client
// can translate the site without touching templates. Templates may not contain visible text of their own.
// Expressions without markup become {}, so only literal text between tags is left to find.
function template(text) {
	let t = code(text)
		.replace(/^---[\s\S]*?^---/m, "")
		.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");
	for (let prev; prev !== t; ) {
		prev = t;
		t = t.replace(/\{[^{}<]*\}/g, "{}");
	}
	return t;
}
const TEXT = /(?:<\/?[A-Za-z][\w.:-]*(?:\s[^<>]*?)?>|\})([^<>{}]*\p{L}{2,}[^<>{}]*)(?=<|\{)/gu;
const WORDS = /\p{L}{2,}/u;
// DataToggle.astro is the dev-only stress-data switch; the build never ships it.
for (const f of astro.filter((f) => !f.endsWith("DataToggle.astro"))) {
	const t = template(read(f));
	// Text left after an expression is JavaScript when it still holds operators.
	const text = [...t.matchAll(TEXT)].map((m) => m[1].trim()).find((run) => !/[=&|?;()]/.test(run));
	const attr = t.match(/\b(?:aria-label|alt|title|placeholder)="([^"]*)"/);
	const found = text ?? (attr && WORDS.test(attr[1]) ? attr[1] : undefined);
	if (found)
		fail(f, `"${found.slice(0, 40)}" is copy in a template. Put page copy in EmDash (a pages field, or a "blocks" ` +
			`entry read with getBlock()) and UI chrome in site.config.mjs › ui.`);
}

// 8. Links to built-in routes go through src/utils/links.ts, so renaming a route in site.config.mjs renames it everywhere.
const segments = [site.routes.blog, site.routes.contact, site.routes.quiz].join("|");
const HARD_LINK = new RegExp(`["'\`]/(${segments})(?=["'\`/#?])`);
for (const f of src.filter((f) => !f.endsWith("utils/links.ts"))) {
	const hit = code(read(f)).match(HARD_LINK);
	if (hit) fail(f, `"/${hit[1]}" is hard-coded; use paths from src/utils/links.ts (routes are named in site.config.mjs).`);
}

// 9. One source for client identity: the Astro site URL comes from site.config.mjs, and the seed defaults match it.
if (!/\bsite:\s*site\.url\b/.test(code(read("astro.config.mjs"))))
	fail("astro.config.mjs", "set site: site.url; the domain is configured in site.config.mjs.");
if (seed.defaultLocale !== site.locale)
	fail("seed/seed.json", `defaultLocale is "${seed.defaultLocale}" but site.config.mjs says "${site.locale}"; make them equal.`);
for (const slug of Object.values(site.pages))
	if (!seed.content.pages.some((page) => page.slug === slug))
		fail("seed/seed.json", `no page with slug "${slug}"; site.config.mjs › pages names it, so templates read it.`);

// 10. Internal links in the seed (menus, buttons, links in text) point at a route that exists, so renaming a
// route in site.config.mjs cannot leave the demo content pointing at the old path.
const known = new Set([
	"/",
	...Object.entries(site.routes).filter(([name]) => name !== "quiz" || site.modules.quiz).map(([, segment]) => `/${segment}`),
	...seed.content.pages.map((page) => `/${page.slug}`),
	...seed.content.posts.map((post) => `/${site.routes.blog}/${post.slug}`),
]);
(function links(value) {
	if (Array.isArray(value)) return value.forEach(links);
	if (!value || typeof value !== "object") return;
	for (const [key, v] of Object.entries(value)) {
		if (typeof v !== "string" || !/^(url|href|button_url|cta_url|link)$/.test(key)) links(v);
		else if (v.startsWith("/") && !v.startsWith("/placeholders/") && !known.has(v.split(/[?#]/)[0]))
			fail("seed/seed.json", `link "${v}" matches no route; routes are named in site.config.mjs and pages by their slug.`);
	}
})(seed);

// 11. Motion respects prefers-reduced-motion: the stylesheet keeps its reduced-motion block (DESIGN.md › Motion).
if (!/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(read("src/styles/global.css")))
	fail("src/styles/global.css", "restore the @media (prefers-reduced-motion: reduce) rules; animations must be optional.");

if (errors.length) {
	console.error(errors.map((e) => `✗ ${e}`).join("\n"));
	process.exit(1);
}
console.log(`check-rules: ${src.length} source files OK`);
