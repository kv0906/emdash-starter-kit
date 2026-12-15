import { slugify } from "emdash";
import site from "../../site.config.mjs";

// These keys are referenced by templates or by the site's seeded navigation.
// A client that adds a page read by name in a template lists its slug here.
const fixed = new Map<string, string[]>([
	["pages", Object.values(site.pages)],
	["blocks", [
		"home-hero", "nav-cta", "blog-intro", "closing-cta", "latest-posts", "explore",
		"promo", "pillars", "not-found", "cookie", "related-posts", "post-cta",
	]],
	["forms", ["inquiry"]],
	// Collections of the optional quiz module (modules/quiz); unused until it is enabled.
	["quiz_settings", ["quiz"]],
	["quiz_questions", ["question-1", "question-2", "question-3", "question-4"]],
	["quiz_results", ["a", "b", "c"]],
]);

const staticPages = new Set([site.routes.blog, site.routes.contact, site.routes.quiz, "404"]);

function invalid(message: string) {
	return { success: false, error: { code: "VALIDATION_ERROR", message } } as const;
}

function pageConflict(slug: string) {
	// The contact route renders the page with the same slug, so that one page may keep it.
	if (staticPages.has(slug) && slug !== site.pages.contact) {
		return invalid(`The path /${slug} already has its own page. Please choose another slug.`);
	}
}

// EmDash binds these handlers per request. Validate at the write, after its
// schema, permission and lock checks, without consuming the request body.
export function guardContentSlugs(emdash: App.Locals["emdash"], method: string, route: string) {
	if (method === "POST" && route === "/_emdash/api/content/[collection]") {
		const create = emdash.handleContentCreate;
		emdash.handleContentCreate = async (collection, body) => {
			if (collection === "pages") {
				const title = body.data.title || body.data.name;
				const conflict = pageConflict(body.slug || (typeof title === "string" ? slugify(title) : ""));
				if (conflict) return conflict;
			}
			return create(collection, body);
		};
	}
	if (method !== "PUT" || route !== "/_emdash/api/content/[collection]/[id]") return;

	// saveContent already resolves the ID or slug for its ownership check.
	const read = emdash.handleContentGetForWrite;
	const update = emdash.handleContentUpdate;
	let current: unknown;
	emdash.handleContentGetForWrite = async (...args) => {
		const result = await read(...args);
		if (result.success) current = result.data.item.slug;
		return result;
	};
	emdash.handleContentUpdate = async (collection, id, body) => {
		if (body.slug !== undefined && body.slug !== current) {
			if (typeof current === "string" && fixed.get(collection)?.includes(current)) {
				return invalid(`The website reads the slug “${current}”. Keep this slug when you edit the content.`);
			}
			if (collection === "pages" && body.slug) {
				const conflict = pageConflict(body.slug);
				if (conflict) return conflict;
			}
		}
		return update(collection, id, body);
	};
}
