/**
 * Dev-only stress data for checking layouts against what editors can type.
 * `?data=worst|empty|one` on any page swaps what EmDash returned for the fixtures in ./worst-case.ts,
 * at the point where each template reads it. The toggle (src/components/DataToggle.astro) sets the param.
 * Production never sees it: the fixture module is imported only inside an import.meta.env.DEV branch,
 * which the build removes.
 */
export const DATA_MODES = ["worst", "empty", "one"] as const;
export type DataMode = (typeof DATA_MODES)[number];

export async function stressData(url: URL) {
	if (import.meta.env.DEV) {
		const mode = url.searchParams.get("data");
		if (DATA_MODES.includes(mode as DataMode)) return (await import("./worst-case")).fixtures(mode as DataMode);
	}
	return null;
}
