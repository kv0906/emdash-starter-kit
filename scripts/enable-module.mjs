#!/usr/bin/env node
/**
 * Turns on an optional module from modules/<name>: copies its files into the project, adds its collections
 * and default content to seed/seed.json, and sets modules.<name> in site.config.mjs.
 *
 *   pnpm module:quiz
 *
 * A site that is already set up does not re-read the seed: create the module's collections in the admin
 * there, or apply the seed to a fresh database.
 */
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const name = process.argv[2];
const root = new URL("..", import.meta.url);
const dir = new URL(`modules/${name}/`, root);
if (!name || !existsSync(dir)) {
	console.error("Usage: node scripts/enable-module.mjs <name>   (modules: quiz)");
	process.exit(1);
}

cpSync(new URL("files/", dir), root, { recursive: true });

const configPath = new URL("site.config.mjs", root);
const config = readFileSync(configPath, "utf8");
const off = `${name}: false,`;
if (config.includes(off)) writeFileSync(configPath, config.replace(off, `${name}: true,`));
else if (!config.includes(`${name}: true,`)) {
	console.error(`site.config.mjs: expected "${off}" under modules; set ${name}: true by hand.`);
	process.exit(1);
}

const seedPath = new URL("seed/seed.json", root);
const seed = JSON.parse(readFileSync(seedPath, "utf8"));
(await import(new URL("seed.mjs", dir).href)).default(seed);
writeFileSync(seedPath, `${JSON.stringify(seed, null, "\t")}\n`);

console.log(`Module "${name}" enabled: files copied, seed updated, site.config.mjs › modules.${name} = true.\nRun pnpm check.`);
