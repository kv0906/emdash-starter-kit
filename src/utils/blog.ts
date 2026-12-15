import { extractPlainText, type getEmDashEntry } from "emdash";

export type BlogPost = NonNullable<Awaited<ReturnType<typeof getEmDashEntry<"posts">>>["entry"]>;

export function postLimit(size: number | undefined, fallback: number) {
	return size && Number.isInteger(size) && size > 0 ? Math.min(size, 60) : fallback;
}

/** Case- and accent-insensitive: "cafe" finds "Café". đ is listed because it has no decomposition. */
function normalize(text: string) {
	return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
}

export function searchPosts(posts: BlogPost[], query: string) {
	const words = normalize(query).trim().split(/\s+/).filter(Boolean);
	if (!words.length) return posts;
	return posts.filter(({ data }) => {
		const text = normalize([data.title, data.excerpt, data.author_name, extractPlainText(data.content)].join(" "));
		return words.every((word) => text.includes(word));
	});
}
