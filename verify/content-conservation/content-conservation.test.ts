/**
 * Property: every word an editor writes in a `pages` entry reaches the rendered page exactly once.
 *
 * EditablePage.astro regroups Portable Text into sections, cards, profile cards, timeline steps,
 * "old → new" rows, roots diagrams and (home page) paper notes. Each regrouping can drop or repeat editor
 * text without any error, and the editor only notices when a visitor does. These checks render the real
 * component (Astro container, real emdash/ui PortableText) on generated content and count every word the
 * generator wrote.
 *
 * Words are unique tokens (w0x, w1x, …) so a count of 1 means "kept, not repeated". Image blocks carry a
 * token as alt text and are counted in alt attributes.
 */
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import fc from "fast-check";
import { beforeAll, expect, test, vi } from "vitest";

vi.mock("../../src/layouts/Base.astro", async () => await import("./BaseStub.astro"));
vi.mock("../../src/utils/blocks", () => ({ getBlock: async () => null }));
vi.mock("emdash", async (orig) => ({
	...(await orig<object>()),
	getSiteSettingsWithCacheHint: async () => ({ data: { title: "Starter Site" }, cacheHint: {} }),
	getSeoMeta: () => ({ title: "t", ogTitle: "t", description: "", canonical: "/" }),
}));

const KINDS = ["normal", "h2", "h3", "blockquote", "bullet", "number", "image"] as const;
type Kind = (typeof KINDS)[number];
type Mode = "default" | "timeline" | "profiles" | "home";
const MODES: Mode[] = ["default", "timeline", "profiles", "home"];

type Shape = { kind: Kind; end: string; spans: { words: number; seps: string[]; strong: boolean }[] };
type Built = { kind: Kind; text: string; tokens: string[]; block: Record<string, unknown> };

/** One block of the given kinds; `seps` are the separators an editor may put between words. */
const shape = (seps: string[], kinds: readonly Kind[] = KINDS) =>
	fc.record({
		kind: fc.constantFrom(...kinds),
		// Trailing punctuation editors type. Layout rules may key on it (a heading ending in "?" is a question;
		// a "old → new" line ending in "→" has nothing on the new side yet).
		end: fc.constantFrom("", "?", " ?", ":", "? ", " →"),
		spans: fc.array(
			fc.record({
				words: fc.integer({ min: 1, max: 4 }),
				seps: fc.array(fc.constantFrom(...seps), { minLength: 3, maxLength: 3 }),
				strong: fc.boolean(),
			}),
			{ minLength: 1, maxLength: 2 },
		),
	});
const content = (seps: string[]) => fc.array(shape(seps), { maxLength: 12 });

/** Turns shapes into Portable Text exactly as EmDash stores it (see ec_pages.content). */
function build(shapes: Shape[]): Built[] {
	let n = 0;
	return shapes.map((s, i) => {
		const key = `k${i}`;
		if (s.kind === "image") {
			const alt = `w${n++}x`;
			return {
				kind: s.kind,
				text: alt,
				tokens: [alt],
				block: { _type: "image", _key: key, asset: { _ref: `M${i}`, url: `/_emdash/api/media/file/M${i}.webp` }, alt },
			};
		}
		const tokens: string[] = [];
		const children = s.spans.map((sp, j) => {
			const words = Array.from({ length: sp.words }, () => `w${n++}x`);
			tokens.push(...words);
			const text = words.reduce((acc, w, k) => (k === 0 ? w : acc + sp.seps[k - 1] + w), "");
			// Later spans start with a space, as the editor stores "bold part" + " rest".
			const last = j === s.spans.length - 1 ? s.end : "";
			return { _type: "span", _key: `${key}s${j}`, text: (j === 0 ? text : ` ${text}`) + last, marks: sp.strong ? ["strong"] : [] };
		});
		const list = s.kind === "bullet" || s.kind === "number";
		const block: Record<string, unknown> = {
			_type: "block",
			_key: key,
			style: list ? "normal" : s.kind,
			markDefs: [],
			children,
			...(list ? { listItem: s.kind, level: 1 } : {}),
		};
		return { kind: s.kind, text: children.map((c) => c.text).join(""), tokens, block };
	});
}

let container: AstroContainer;
let EditablePage: unknown;
beforeAll(async () => {
	container = await AstroContainer.create();
	EditablePage = (await import("../../src/components/EditablePage.astro")).default;
});

async function check(built: Built[], mode: Mode) {
	const page = {
		id: "trang-thu",
		data: { id: "01TEST", title: "tieu de", lead: "doan mo dau", content: built.map((b) => b.block) },
		edit: { title: {}, lead: {}, cover: {} },
	};
	const html: string = await container.renderToString(EditablePage as never, {
		props: {
			page,
			closingCta: false,
			timeline: mode === "timeline",
			profiles: mode === "profiles",
			isHome: mode === "home",
		},
	});
	const body = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ");
	const altText = [...body.matchAll(/\balt="([^"]*)"/g)].map((m) => m[1]).join(" ");
	const visibleText = body.replace(/<[^>]*>/g, " ");
	const count = (haystack: string) => {
		const c = new Map<string, number>();
		for (const m of haystack.matchAll(/w\d+x/g)) c.set(m[0], (c.get(m[0]) ?? 0) + 1);
		return c;
	};
	const inText = count(visibleText);
	const inAlt = count(altText);
	const problems: string[] = [];
	built.forEach((b, i) => {
		for (const t of b.tokens) {
			const seen = (b.kind === "image" ? inAlt : inText).get(t) ?? 0;
			if (seen !== 1) problems.push(`${t} shown ${seen}× (block #${i}, ${b.kind}: "${b.text}")`);
		}
	});
	if (/\bundefined\b|\bNaN\b|\bUNDEFINED\b/.test(visibleText)) problems.push(`page shows "undefined" or "NaN"`);
	expect(problems, `mode=${mode}\n${problems.join("\n")}`).toEqual([]);
}

const RUNS = Number(process.env.RUNS ?? 150);

test("reordering blocks never loses or repeats the page body", async () => {
	const quote = { _type: "quote", title: "quoteMarker" };
	const article = { _type: "article" };
	const feature = { _type: "feature", title: "featureMarker" };
	for (const [sections, expected] of [
		[[quote, article, feature], ["quoteMarker", "bodyMarker", "featureMarker"]],
		[[feature, article, quote, article], ["featureMarker", "bodyMarker", "quoteMarker"]],
		[[quote], ["bodyMarker", "quoteMarker"]],
	] as const) {
		const content = [{ _type: "block", style: "normal", children: [{ _type: "span", text: "bodyMarker" }] }];
		const page = { id: "landing", data: { title: "Demo", sections, content }, edit: {} };
		const html = await container.renderToString(EditablePage as never, { props: { page, closingCta: false } });
		expect(html.match(/(?:quote|body|feature)Marker/g)).toEqual(expected);
	}
});

test("structure: sections, cards, images, timeline and profiles keep every word", async () => {
	await fc.assert(
		fc.asyncProperty(content([" "]), fc.constantFrom(...MODES), async (shapes, mode) => check(build(shapes), mode)),
		{ numRuns: RUNS },
	);
});

test('"old → new" lists keep every word', async () => {
	await fc.assert(
		fc.asyncProperty(content([" ", " → "]), fc.constantFrom(...MODES), async (shapes, mode) => check(build(shapes), mode)),
		{ numRuns: RUNS },
	);
});

test('profile headings "Name · Role" keep every word', async () => {
	await fc.assert(
		fc.asyncProperty(content([" ", " · "]), async (shapes) => check(build(shapes), "profiles")),
		{ numRuns: RUNS },
	);
});

// Paper notes need a home page section with an image, a bulleted list and text after it; random content
// rarely builds that within the run budget, so this property always does.
test("home page paper notes keep every word", async () => {
	const notesSection = fc
		.tuple(
			shape([" "], ["h2"]),
			shape([" "], ["image"]),
			fc.array(shape([" "], ["normal"]), { maxLength: 2 }),
			fc.array(shape([" "], ["bullet"]), { minLength: 1, maxLength: 3 }),
			shape([" "], ["normal"]),
			fc.array(shape([" "], ["normal", "bullet"]), { maxLength: 2 }),
		)
		.map(([h2, image, before, items, after, more]) => [h2, image, ...before, ...items, after, ...more]);
	await fc.assert(
		fc.asyncProperty(content([" "]), notesSection, async (rest, section) => check(build([...section, ...rest]), "home")),
		{ numRuns: RUNS },
	);
});
