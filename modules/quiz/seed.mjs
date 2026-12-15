// Adds the quiz collections, their default content and the quiz link in the promo block to an EmDash seed.
// Idempotent: collections that exist are left alone, so editorial changes survive a second run.
import site from "../../site.config.mjs";
import { settings, questions, results } from "../../src/utils/quiz-defaults.mjs"; // copied there by scripts/enable-module.mjs

const field = (slug, label, type = "string") => ({ slug, label, type, required: type !== "image" });
const illustration = field("illustration", "Illustration (leave empty for the built-in one)", "image");

export default function quiz(seed) {
	function add(slug, label, description, fields, entries) {
		if (seed.collections.some((collection) => collection.slug === slug)) return;
		seed.collections.push({ slug, label, labelSingular: label, description, supports: ["drafts", "revisions"], group: "Quiz", fields });
		seed.content[slug] = Object.entries(entries).map(([key, data]) => ({
			id: `${slug}:${key}`, slug: key, status: "published", data: { ...data },
		}));
	}

	add("quiz_settings", "Quiz: intro and stages", "Edit the entry “quiz” and keep its slug. Question 5 only picks the advice for the visitor's stage.", [
		field("title", "Title"),
		field("seo_description", "Description for search engines", "text"),
		field("brand", "Name at the top of the card"),
		illustration,
		field("eyebrow", "Label above the title"),
		field("intro", "Introduction", "text"),
		field("meta_count", "Label: number of questions"),
		field("meta_signup", "Label: sign-up"),
		field("meta_tip", "Label: tip"),
		field("start_label", "Start button"),
		field("back_label", "Back button"),
		field("segment_question", "Question 5: stage"),
		...[1, 2, 3].flatMap((n) => [
			field(`segment_${n}`, `Stage ${n}: option`),
			field(`advice_${n}`, `Stage ${n}: advice`, "text"),
		]),
		field("result_label", "Result label"),
		field("result_intro", "Lead-in before the result name"),
		field("pillar_label", "Label before the starting point"),
		field("strength_label", "Heading: strength"),
		field("segment_label", "Label before the stage"),
		field("try_label", "Heading: exercise"),
		field("cta_label", "Contact button"),
		field("cta_url", `Internal path of the contact button (for example ${settings.cta_url})`),
		field("restart_label", "Restart button"),
		field("note", "Note at the end", "text"),
	], { quiz: settings });

	add("quiz_questions", "Quiz: questions", "Keep the slugs question-1 to question-4. On a tie, question 4 decides the result.", [
		field("title", "Question"),
		field("a", `A · ${results.a.title}`, "text"),
		field("b", `B · ${results.b.title}`, "text"),
		field("c", `C · ${results.c.title}`, "text"),
	], Object.fromEntries(questions.map((question, i) => [`question-${i + 1}`, question])));

	add("quiz_results", "Quiz: results", "Keep the slugs a, b and c.", [
		field("title", "Result name"),
		illustration,
		field("pillar", "Where to start"),
		field("description", "Description", "text"),
		field("strength", "Strength", "text"),
		field("activity", "Exercise to try", "text"),
	], results);

	// Point the home page promo at the quiz while it still has the starter's default link.
	const promo = seed.content.blocks?.find(({ slug }) => slug === "promo");
	if (promo && promo.data.button_url === settings.cta_url) {
		Object.assign(promo.data, {
			eyebrow: settings.eyebrow,
			title: settings.title,
			body: settings.intro,
			button_label: settings.start_label,
			button_url: `/${site.routes.quiz}`,
		});
	}
}
