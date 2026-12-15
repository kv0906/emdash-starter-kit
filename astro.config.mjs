import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import devFirstRun from "./scripts/dev-first-run.mjs";
import site from "./site.config.mjs";

const { routes, modules, fonts } = site;

/** Built-in routes live in src/routes and get their URL from site.config.mjs, so a client can rename them. */
const siteRoutes = {
	name: "site-routes",
	hooks: {
		"astro:config:setup": ({ injectRoute }) => {
			injectRoute({ pattern: `/${routes.blog}`, entrypoint: "./src/routes/blog/index.astro" });
			injectRoute({ pattern: `/${routes.blog}/[slug]`, entrypoint: "./src/routes/blog/[slug].astro" });
			injectRoute({ pattern: `/${routes.contact}`, entrypoint: "./src/routes/contact.astro" });
			if (modules.quiz) injectRoute({ pattern: `/${routes.quiz}`, entrypoint: "./src/routes/quiz.astro" });
		},
	},
};

const font = (cssVariable, family) => ({
	provider: fontProviders.google(),
	cssVariable,
	// The fallback faces are measured by hand in global.css. Astro's generated fallbacks measure the first
	// subset file, which for "vietnamese" has no a–z, and come out ~7% off: text rewraps when the font loads.
	optimizedFallbacks: false,
	...family,
});

export default defineConfig({
	site: site.url,
	output: "server",
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	fonts: [font("--font-body", fonts.body), font("--font-display", fonts.display)],
	integrations: [
		siteRoutes,
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
		}),
		devFirstRun(),
	],
	devToolbar: { enabled: false },
	// `astro dev` only: EmDash's inline editor (Edit mode) loads tiptap directly, while @emdash-cms/admin ships
	// pre-bundled with its own copy of prosemirror-state. Two copies register the same plugin key ("plugin$") and
	// the editor fails to open. Optimising tiptap in the same pass leaves one copy. Production builds only have one.
	vite: {
		build: {
			// Inline public styles without embedding the large admin bundle or images.
			assetsInlineLimit: (path, bytes) => path.endsWith(".css") ? bytes.length < 48 * 1024 : undefined,
		},
		optimizeDeps: {
			include: [
				"@tiptap/core",
				"@tiptap/react",
				"@tiptap/react/menus",
				"@tiptap/suggestion",
				"@tiptap/extension-placeholder",
				"@tiptap/extension-typography",
				"@tiptap/extension-code-block-lowlight",
				"@tiptap/pm/commands",
				"@tiptap/pm/model",
				"@tiptap/pm/schema-list",
				"@tiptap/pm/state",
				"@tiptap/pm/transform",
			].map((dep) => `emdash > ${dep}`),
		},
	},
});
