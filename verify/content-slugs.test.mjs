import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../node_modules/emdash/dist/astro/routes/api/content/_collection_/index.mjs";
import { PUT } from "../node_modules/emdash/dist/astro/routes/api/content/_collection_/_id_.mjs";
import seed from "../seed/seed.json" with { type: "json" };
import site from "../site.config.mjs";
import { guardContentSlugs } from "../src/utils/content-slugs.ts";

// Exercise EmDash's installed REST handlers, substituting only the storage calls.
async function save({ collection = "pages", current, slug, title = "New", user = { id: "editor", role: 40 } }) {
	const method = current ? "PUT" : "POST";
	const route = "/_emdash/api/content/[collection]" + (current ? "/[id]" : "");
	const id = "opaque-id";
	const writes = [];
	function write(body) {
		writes.push(body);
		return { success: true, data: {}, liveContentChanged: false };
	}
	const emdash = {
		handleContentGetById: assert.fail,
		handleContentGetForWrite: () => ({ success: true, data: { item: { id, slug: current, status: "published" } } }),
		handleContentUpdate: (_, id, body) => write(body),
		handleContentCreate: (_, body) => write(body),
	};
	guardContentSlugs(emdash, method, route);
	const request = new Request(`https://example.org/_emdash/api/content/${collection}${current ? `/${id}` : ""}`, {
		method,
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ data: { title }, slug, overrideLock: true }),
	});
	const response = await (current ? PUT : POST)({ request, params: { collection, id }, locals: { emdash, user } });
	const result = await response.json();
	assert.equal(writes.length, response.ok ? 1 : 0);
	if (response.ok) assert.equal(writes[0].data.title, title);
	if (response.status === 400) assert.equal(result.error.code, "VALIDATION_ERROR");
	return response.status;
}

const { blog, quiz } = site.routes;
const { home } = site.pages;

test("entries the templates read by slug accept content edits but not renames or clearing the slug", async () => {
	const fixed = {
		pages: Object.values(site.pages),
		blocks: seed.content.blocks.map(({ slug }) => slug),
		forms: ["inquiry"],
		// Collections of the optional quiz module stay guarded whether or not it is enabled.
		quiz_settings: ["quiz"],
		quiz_questions: ["question-1", "question-4"],
		quiz_results: ["a", "b", "c"],
	};
	for (const [collection, slugs] of Object.entries(fixed)) {
		for (const current of slugs) {
			for (const slug of [current, undefined, null, "", "different"]) {
				const status = await save({ collection, current, slug });
				assert.equal(status, slug === current || slug === undefined ? 200 : 400, `${collection}/${current} → ${slug}`);
			}
		}
	}
});

test("every fixed page and block exists in the seed", () => {
	for (const slug of Object.values(site.pages)) assert.ok(seed.content.pages.some((page) => page.slug === slug), slug);
	assert.ok(seed.content.forms.some((form) => form.slug === "inquiry"));
});

test("pages cannot take static routes on creation, automatic slug generation or rename", async () => {
	for (const slug of [blog, quiz, "404"]) {
		assert.equal(await save({ slug }), 400);
		assert.equal(await save({ title: slug.replace("-", " ").toUpperCase() }), 400);
		assert.equal(await save({ current: "other", slug }), 400);
	}
	assert.equal(await save({ title: "Blog", slug: `my-${blog}` }), 201);
	assert.equal(await save({ current: "other", slug: "new-name" }), 200);
	assert.equal(await save({ collection: "posts", current: home, slug: blog }), 200);
});

test("EmDash still checks authentication and permissions before slug validation", async () => {
	for (const current of [undefined, home]) {
		assert.equal(await save({ current, slug: blog, user: null }), 401);
		assert.equal(await save({ current, slug: blog, user: { id: "reader", role: 10 } }), 403);
	}
});
