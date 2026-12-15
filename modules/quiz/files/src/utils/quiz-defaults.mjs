// Fallback copy for the quiz, and the content seeded into EmDash by modules/quiz/seed.mjs.
// Placeholder text: replace it in the admin (Quiz collections) or here before seeding a client.
import site from "../../site.config.mjs";

export const settings = {
	title: "Where should you start?",
	seo_description: "Five short questions, two minutes: see where you are and which first step fits you.",
	brand: site.name,
	eyebrow: "Two-minute check",
	intro: "Five short questions to see where you are today and what to start with. There are no right or wrong answers.",
	meta_count: "5 questions",
	meta_signup: "No sign-up",
	meta_tip: "One thing to try today",
	start_label: "Start",
	back_label: "← Previous question",
	segment_question: "How far along are you?",
	segment_1: "Just starting",
	segment_2: "Under way",
	segment_3: "Close to a deadline",
	advice_1: "You have time to explore. Try things, learn what fits, and decide without pressure.",
	advice_2: "Enough time to keep exploring while you settle on a direction.",
	advice_3: "Focus on what you already have. It is usually more than you think.",
	result_label: "Result",
	result_intro: "You are",
	pillar_label: "Start with:",
	strength_label: "What you already have",
	segment_label: "Your stage:",
	try_label: "Try this today",
	cta_label: "Talk to us about this result",
	cta_url: `/${site.routes.contact}#${site.contactAnchor}`,
	restart_label: "Start over",
	note: "The result is not a grade. It only suggests a starting point.",
};

export const questions = [
	{
		title: "When you have a free hour, you usually…",
		a: "Get something done from the list",
		b: "Read or think about a question that interests you",
		c: "Try a few things without settling on one",
	},
	{
		title: "If someone asks what you do, you…",
		a: "Can list a lot, but find it hard to say how it fits together",
		b: "Have many ideas, but few results to show yet",
		c: "Need a moment to think",
	},
	{
		title: "About your next goal, you…",
		a: "Have one or two clear directions",
		b: "Have a few interests you want to look into",
		c: "Do not know where to begin",
	},
	{
		title: "What you want most from us is…",
		a: "Help turning what you have into one clear story",
		b: "Suggestions that match what you care about",
		c: "Questions that help you see your situation",
	},
];

export const results = {
	a: {
		title: "The Doer", pillar: "Tell the story",
		description: "You already have plenty of material. The next step is not doing more, but finding the thread that connects it.",
		strength: "Real experience and the habit of getting started.",
		activity: "Pick the three things you remember best. For each, write one sentence: what made you start?",
	},
	b: {
		title: "The Explorer", pillar: "Discover",
		description: "You are curious and like to think things through. That is a good base for choosing what to do on purpose.",
		strength: "Independent thinking and questions of your own.",
		activity: "List three questions you keep coming back to. Which one do you most want to follow up?",
	},
	c: {
		title: "The Thinker", pillar: "Take the lead",
		description: "You are at the most useful step: pausing to understand where you are before you run.",
		strength: "Honesty with yourself and a willingness to look again.",
		activity: "Remember the last time you lost track of time doing something. What were you doing, and why?",
	},
};
