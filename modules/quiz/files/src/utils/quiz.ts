export const outcomes = ["a", "b", "c"] as const;
export const segments = ["1", "2", "3"] as const;

// Only option positions count. Question four breaks a tie; question five (the segment) never votes.
export function score(answers: readonly number[]) {
	const votes = answers.slice(0, 4);
	const counts = outcomes.map((_, i) => votes.filter((answer) => answer === i).length);
	const max = Math.max(...counts);
	const fourth = votes[3];
	return {
		outcome: outcomes[counts[fourth] === max ? fourth : counts.indexOf(max)],
		segment: segments[answers[4]],
	};
}

export function quizCopy<T extends Record<string, string>>(defaults: T, data?: object): T {
	const copy = { ...defaults };
	for (const key in copy) {
		const value = data && Reflect.get(data, key);
		if (typeof value === "string" && value.trim()) Object.assign(copy, { [key]: value.trim() });
	}
	return copy;
}

// Never forward quiz answers to an external origin, even after URL normalization.
export function contactPath(path: string, fallback: string) {
	if (!path.startsWith("/") || path.startsWith("//") || /[\\\x00-\x1f]/.test(path)) return fallback;
	const url = new URL(path, "https://quiz.invalid");
	return url.pathname.startsWith("//") ? fallback : path;
}
