// Run against a seeded local production build: node verify/public-pages.mjs http://localhost:4401
import assert from "node:assert/strict";
import site from "../site.config.mjs";
import seed from "../seed/seed.json" with { type: "json" };

const { origin } = new URL(process.argv[2]);
const cdn = "cloudflare-cdn-cache-control";

async function read(path, headers) {
	const response = await fetch(new URL(path, origin), { redirect: "manual", headers });
	return { status: response.status, headers: response.headers, body: await response.text() };
}

const home = await read("/");
assert.equal(home.status, 200);
assert.match(home.headers.get(cdn), /public, max-age=60\b/);
assert.match(home.headers.get("cache-tag"), /emdash:menu:footer/);
assert.match(home.body, /<h1 id="hero-title"/);

for (const [path, headers] of [
	["/?_preview=invalid"],
	["/", { cookie: "session=test" }],
	["/", { authorization: "Bearer test" }],
	["/_emdash/admin"],
	["/missing-page-for-cache-test"],
]) {
	const response = await read(path, headers);
	assert.equal(response.headers.get(cdn), "no-store", path);
}

const pages = await read("/sitemap-pages.xml");
const urls = [...pages.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const { blog, quiz } = site.routes;
for (const path of ["/", `/${blog}`]) assert.ok(urls.includes(origin + path), path);
assert.equal(urls.includes(`${origin}/${quiz}`), site.modules.quiz);
assert.ok(!urls.includes(`${origin}/${site.pages.home}`));

const article = await read(`/${blog}/${seed.content.posts[0].slug}`);
assert.equal(article.status, 200);
assert.match(article.body, /property="og:type" content="article"/);
assert.match(article.body, /"@type":"BlogPosting"/);
assert.match(article.body, /"datePublished":"\d{4}-/);
