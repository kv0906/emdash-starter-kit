import { fileURLToPath } from "node:url";
import { getViteConfig } from "astro/config";

const stubs: Record<string, string> = {
	"virtual:emdash/block-components": "export const pluginBlockComponents = {};",
	"virtual:emdash/config": "export default {};",
};

// configFile: false loads only Astro's .astro compiler, without the Cloudflare adapter or the EmDash
// integration, so the component renders in plain Node. The database-backed parts are mocked in the test.
export default getViteConfig(
	{
		// The EmDash integration normally provides these virtual modules. PortableText only needs the plugin
		// block registry (the starter registers no plugin blocks) and the site config (only read for the site origin).
		plugins: [
			{
				name: "emdash-virtual-stubs",
				resolveId: (id) => (id in stubs ? `\0${id}` : undefined),
				load: (id) => stubs[id.slice(1)],
			},
		],
		test: {
			root: import.meta.dirname,
			include: ["*.test.ts"],
			testTimeout: 120_000,
			// beforeAll compiles EditablePage and its images; on a cold cache that takes longer than the 10 s default.
			hookTimeout: 120_000,
		},
	},
	{ configFile: false, root: fileURLToPath(new URL("../../", import.meta.url)) },
);
