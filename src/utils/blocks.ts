import { getEmDashEntry } from "emdash";

/**
 * Reads one entry of the "Content blocks" collection: shared copy that is not a page,
 * such as the pillars, the header button and the closing call to action.
 * Returns null when the editor deleted or unpublished the block, so the section is hidden.
 */
export async function getBlock(slug: string, cache?: { enabled?: boolean; set(hint: unknown): void }) {
	const { entry, error, cacheHint } = await getEmDashEntry("blocks", slug);
	if (error) throw error;
	if (cache?.enabled) cache.set(cacheHint);
	return entry;
}

/** Plain text of each list item in a Portable Text field. */
export function listItems(value: unknown): string[] {
	return ((value ?? []) as { listItem?: string; children?: { text?: string }[] }[])
		.filter((b) => b.listItem)
		.map((b) => (b.children ?? []).map((c) => c.text ?? "").join("").trim())
		.filter(Boolean);
}
