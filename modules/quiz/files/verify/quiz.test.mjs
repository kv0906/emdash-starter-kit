import assert from "node:assert/strict";
import test from "node:test";
import { contactPath, score } from "../src/utils/quiz.ts";

test("the last question breaks ties, and the segment never changes the result", () => {
	for (const [answer, segment] of ["1", "2", "3"].entries()) {
		assert.deepEqual(score([0, 2, 0, 2, answer]), { outcome: "c", segment });
		assert.deepEqual(score([1, 1, 2, 0, answer]), { outcome: "b", segment });
	}
});

test("quiz results stay on site even with an invalid CMS link", () => {
	const fallback = "/contact";
	for (const link of ["//example.org", "/a/..//example.org", "/\\example.org", "https://example.org"]) {
		assert.equal(contactPath(link, fallback), fallback);
	}
	assert.equal(contactPath("/talk#form", fallback), "/talk#form");
});
