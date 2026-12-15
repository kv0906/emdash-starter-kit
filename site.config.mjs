// @ts-check
/**
 * Everything that changes from one client to the next lives in this file.
 * Templates, middleware, the rule checks and the tests all read it, so a new client starts here:
 * run `pnpm init:client`, then edit what is left by hand. Page copy is not here: it lives in EmDash
 * (seed/seed.json for a fresh site, the admin afterwards).
 */
export default {
	/** Fallback site title until the editor sets one in EmDash › Settings. */
	name: "Starter Site",
	/** Production origin, without a trailing slash. Used for canonical URLs and the sitemap. */
	url: "https://example.com",
	/** BCP 47 language of the site: <html lang>, Turnstile widget language. */
	locale: "en",
	/** Browser chrome colour. Keep equal to --color-bg in src/styles/global.css. */
	themeColor: "#f7f5f0",
	/** localStorage key that remembers the analytics consent choice. */
	consentKey: "site-consent",

	/**
	 * URL segment of each built-in route (astro.config.mjs injects them from src/routes).
	 * Translating a route is one edit here plus the matching links in the seed or the admin menus;
	 * `pnpm check` fails while the seed still points at the old path.
	 */
	routes: {
		blog: "blog",
		contact: "contact",
		quiz: "quiz",
	},
	/** id of the form section on the contact page; buttons link to /<contact>#<anchor>. */
	contactAnchor: "inquiry",

	/** Optional features. `pnpm module:quiz` turns the quiz on and adds its collections to the seed. */
	modules: {
		quiz: false,
	},

	/** Slugs of the `pages` entries that templates read by name. */
	pages: {
		home: "home",
		contact: "contact",
		privacy: "privacy",
	},

	/**
	 * Fonts, loaded through Astro's font API (astro.config.mjs). The fallback faces listed here are
	 * declared in src/styles/global.css with measured metrics; when you change a family, re-measure
	 * them or delete the overrides (see DESIGN.md › Typography).
	 * The defaults cover Latin and Vietnamese; add the subsets the client's language needs.
	 */
	fonts: {
		body: {
			name: "Be Vietnam Pro",
			weights: [400, 500, 600],
			subsets: ["vietnamese", "latin"],
			fallbacks: ["Be Vietnam Pro Fallback", "Be Vietnam Pro Fallback Android", "sans-serif"],
		},
		display: {
			name: "Newsreader",
			weights: [500],
			styles: ["normal"],
			subsets: ["vietnamese", "latin"],
			fallbacks: ["Newsreader Fallback", "Newsreader Fallback Android", "Georgia", "serif"],
		},
	},

	/**
	 * Contact form → Notion. Keys are the form's field names; values are the property names of the
	 * Notion data source (create them with these types: name = title, email = email,
	 * phone = phone number, company and message = text, consent = checkbox).
	 */
	inquiry: {
		notion: {
			name: "Name",
			email: "Email",
			phone: "Phone",
			company: "Company",
			message: "Message",
			consent: "Consent",
		},
		notionVersion: "2026-12-01",
	},

	/**
	 * Brand voice: phrases the client never wants on the site (lower case). `pnpm check` fails when
	 * one appears in the seed or in a template. Example: ["guaranteed results", "best in the world"].
	 */
	bannedPhrases: /** @type {string[]} */ ([]),

	/**
	 * Interface text that is not CMS content: aria-labels, pagination, search, last-resort fallbacks
	 * for deleted blocks. Translate this table per client. Templates must not hard-code text
	 * (scripts/check-rules.mjs, rule 7).
	 */
	ui: {
		openMenu: "Open menu",
		closeMenu: "Close menu",
		mainNav: "Main navigation",
		cookieSettings: "Cookie settings",
		cookieNotice: "We use analytics to understand how this website is used. See our",
		cookiePolicy: "privacy policy",
		cookieDeny: "Decline",
		cookieAccept: "Accept",
		notFoundTitle: "Page not found",
		notFoundLead: "The page you are looking for does not exist.",
		backHome: "Back to home",
		featured: "Featured",
		latestPosts: "Latest posts",
		blogTitle: "Blog",
		searchPosts: "Search posts",
		category: "Topic",
		allCategories: "All topics",
		search: "Search",
		clearFilters: "Clear filters",
		noPosts: "No posts yet.",
		pagination: "Pagination",
		firstPage: "First page",
		nextPage: "Next page",
		scrollDown: "Scroll to content",
		chapter: "Chapter",
		replacedBy: ", replaced by: ",
		honeypot: "Website",
	},
};
