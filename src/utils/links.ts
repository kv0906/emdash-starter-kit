import site from "../../site.config.mjs";

/** Built-in paths, derived from site.config.mjs so renaming a route updates every fallback link. */
export const paths = {
	blog: `/${site.routes.blog}`,
	post: (slug: string) => `/${site.routes.blog}/${slug}`,
	contact: `/${site.routes.contact}`,
	/** The inquiry form on the contact page: the default target of every call-to-action button. */
	inquiry: `/${site.routes.contact}#${site.contactAnchor}`,
	quiz: `/${site.routes.quiz}`,
	privacy: `/${site.pages.privacy}`,
};
