import assert from "node:assert/strict";
import test from "node:test";
import { validateSeed } from "emdash";
import seed from "../seed/seed.json" with { type: "json" };
import { postLimit, searchPosts } from "../src/utils/blog.ts";

test("the starter seed is valid", () => {
	assert.deepEqual(validateSeed(structuredClone(seed)).errors, []);
});

test("search ignores case and accents, matches all words across fields even beyond the first page, not hidden metadata", () => {
	const post = { data: {
		title: "Café strategy",
		author_name: "Zoë",
		excerpt: "Redesign",
		content: [{ _type: "block", _key: "invisible", children: [{ _type: "span", text: "Résumé" }] }],
	} };
	const posts = [...Array(25).fill({ data: { title: "Café strategy" } }), post];
	assert.deepEqual(searchPosts(posts, "CAFE  redesign résumé zoe strategy"), [post]);
	assert.deepEqual(searchPosts(posts, "invisible"), []);
	assert.deepEqual(searchPosts(posts, " \t"), posts);
});

test("post counts respect valid sizes, cap large values and fall back for invalid sizes", () => {
	assert.equal(postLimit(1, 20), 1);
	assert.equal(postLimit(150, 20), 60);
	for (const size of [undefined, null, 0, -4, 1.5]) assert.equal(postLimit(size, 20), 20);
});
