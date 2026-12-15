/**
 * Astro integration, `astro dev` only: on a fresh local database it loads seed/seed.json and creates the
 * dev admin, so a new clone shows the demo site without a manual setup step.
 *
 * EmDash's dev-bypass seeds and indexes media usage in one request. A seed of this size passes the
 * per-request D1 query budget, so the first call ends in a 500 with the content already written. This runs
 * the call again (which creates the dev admin) and then finishes the index through the admin repair route.
 */
import { existsSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

/** Creates .env from .env.example with a generated encryption key. Never touches an existing .env. */
function ensureEnv(log) {
	if (existsSync(".env") || !existsSync(".env.example")) return;
	copyFileSync(".env.example", ".env");
	const r = spawnSync("emdash", ["secrets", "generate", "--write=.env", "--force"], { stdio: "ignore", shell: process.platform === "win32" });
	log.info(r.status === 0 ? "Created .env with a new EMDASH_ENCRYPTION_KEY" : "Created .env; set EMDASH_ENCRYPTION_KEY with: npx emdash secrets generate --write=.env --force");
}

async function seedOnFirstRun(origin, log) {
	const api = `${origin}/_emdash/api`;
	const status = await (await fetch(`${api}/setup/status`)).json();
	if (!status.data?.needsSetup) return;

	log.info("Fresh local database: loading seed/seed.json. EmDash logs one DEV_BYPASS_ERROR (query budget) below; it is handled.");
	let res = await fetch(`${api}/setup/dev-bypass`);
	if (!res.ok) res = await fetch(`${api}/setup/dev-bypass`);
	if (!res.ok) throw new Error(`dev-bypass returned ${res.status}; see the error above`);

	const cookie = res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
	const repair = await fetch(`${api}/admin/media-usage/repair`, {
		method: "POST",
		headers: { "content-type": "application/json", "X-EmDash-Request": "1", cookie },
		body: JSON.stringify({ scope: "all" }),
	});
	const index = (await repair.json().catch(() => null))?.data?.status;
	if (index !== "complete") log.warn(`Media usage index is "${index ?? repair.status}". Repair it from the admin's media settings.`);

	log.info(`Demo content loaded. Site: ${origin}  Admin (no password in dev): ${api}/setup/dev-bypass?redirect=/_emdash/admin`);
}

export default function devFirstRun() {
	return {
		name: "dev-first-run",
		hooks: {
			"astro:config:setup": ({ command, logger }) => {
				if (command === "dev") ensureEnv(logger);
			},
			"astro:server:start": ({ address, logger }) => {
				const origin = `http://localhost:${address.port}`;
				seedOnFirstRun(origin, logger).catch((error) =>
					logger.warn(`Could not load the seed automatically (${error.message}). Open ${origin}/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin, twice if the first try fails.`),
				);
			},
		},
	};
}
