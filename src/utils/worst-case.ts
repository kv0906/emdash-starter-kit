/**
 * Worst-case content for the dev-only data toggle (see ./data-mode.ts). Every value is something an
 * editor could type in the admin: long titles and names, accented and decomposed (NFD) characters, an
 * unbreakable word, academic titles before a name, a member with no photo or no role, a post with no image
 * or category, an email or link in body text, empty optional fields. "empty" leaves every optional field
 * blank and every list at 0; "one" has one of each.
 * The shapes match what EmDash returns, so templates render these exactly as they render real entries.
 * Pages are matched by the slugs of the starter seed; any other page gets the default body.
 */
import type { MenuItem, getEmDashEntry } from "emdash";
import site from "../../site.config.mjs";
import type { DataMode } from "./data-mode";
import { paths } from "./links";
import portrait from "../assets/hero/subject.webp";
import panorama from "../assets/og-default.jpg";
import square from "../assets/promo.svg";

type Entry<C extends "pages" | "posts" | "blocks"> = NonNullable<Awaited<ReturnType<typeof getEmDashEntry<C>>>["entry"]>;
type PageEntry = Entry<"pages">;
type PostEntry = Entry<"posts">;
type BlockEntry = Entry<"blocks">;

// A file deleted from the media library, plus a portrait (3:4), a wide banner (1.9:1) and a square from src/assets.
const DELETED = "/_emdash/api/media/file/01M8ZZZZZZZZZZZZZZZZZZZZZZ.webp";
const EMAIL = "new-business.enquiries@a-very-long-company-name-international.example.com";
const LINK = `https://www.example.com${paths.blog}/a-long-article-slug-pasted-straight-from-the-address-bar?utm_source=newsletter&utm_campaign=spring-2027`;

// ---------- Portable Text, shaped as EmDash stores it ----------
let n = 0;
const key = () => `wc${n++}`;
const span = (text: string, strong = false) => ({ _type: "span", _key: key(), text, marks: strong ? ["strong"] : [] });
const block = (text: string, style = "normal", extra: object = {}) => ({
	_type: "block",
	_key: key(),
	style,
	markDefs: [],
	children: [span(text)],
	...extra,
});
const h2 = (t: string) => block(t, "h2");
const h3 = (t: string) => block(t, "h3");
const p = (t: string) => block(t);
const quote = (t: string) => block(t, "blockquote");
const bullet = (t: string) => block(t, "normal", { listItem: "bullet", level: 1 });
/** Numbered step; with `lead`, the step starts with a bold phrase as editors write them. */
const step = (lead: string, rest = "") => ({
	...block("", "normal", { listItem: "number", level: 1 }),
	children: rest ? [span(lead, true), span(` ${rest}`)] : [span(lead)],
});
const image = (url: string, alt: string, width = 1600, height = 1200) => ({
	_type: "image",
	_key: key(),
	asset: { _ref: `wc-${key()}`, url },
	alt,
	width,
	height,
});
const media = (src: string, alt: string, width: number, height: number) => ({ id: `wc-${key()}`, src, alt, width, height });

// ---------- Copy ----------
const LONG_LEAD =
	"More than a good-looking website. We work with founders, marketing teams and their agencies through the whole project: understanding the audience, shaping the message, choosing what to build first and telling the story honestly, clearly and with a plan, from the first workshop to the day after launch and beyond.";
const LONG_EXCERPT =
	"Clients often ask whether it is too early to start before the brand is final, or too late once the launch date is fixed. The short answer is that it is never too early to understand your audience and never too late to tell the story you already have. This article walks through each stage: discovery, a first prototype, content, build and launch. A checklist at the end helps you and your team see where you are today and what to do next week.";

/** Worst-case body for each page slug, built with the layout rules in EditablePage.astro in mind. */
function worstContent(slug: string) {
	switch (slug) {
		case site.pages.home:
			return [
				h2("For teams who think things through, ask questions and want to choose their own direction"),
				image(square.src, "Illustration", square.width, square.height),
				bullet("You have shipped many campaigns, pages and launches, but they do not add up to one story about who you are."),
				bullet("You like to think."),
				bullet(`Prefer to ask first? Email ${EMAIL}`),
				p("See yourself in one of these? Tell us which, and we will suggest where to start. It takes about two minutes."),
				h2("How you get there matters as much as the result"),
				quote(
					"Success is not only the launch. It is also what the team learns on the way: making decisions, owning them and getting better with every draft, every conversation and every attempt.",
				),
				// List that becomes roots: first line above ground, many roots, a long label and an unbreakable word.
				bullet("A launch on the date you planned, on the budget you agreed"),
				bullet("Clarity"),
				bullet("A team that can keep the site up to date without calling anyone"),
				bullet("Independence"),
				bullet("Donaudampfschifffahrtsgesellschaft"),
				bullet(EMAIL),
				bullet("An honest story"),
				h2("What we are not"),
				p("Three things we choose not to do."),
				bullet("Templates → Design"),
				bullet("Writing every page, picking every photo and deciding every priority for you → You decide; we ask questions and challenge until the story is yours"),
				bullet("Promises about results → A plan for each stage → clear next steps"),
				bullet("More features for the sake of it →"),
			];
		case "about":
			return [
				h2("The founder's story: from a freelancer who thought there was nothing special to say to a studio of twelve"),
				p(
					"Ten years in, the missing piece turned out not to be skills but the ability to understand and explain the work. Read more at " +
						LINK,
				),
				h2("Strategy · Design · Engineering"),
				image(portrait.src, "A portrait photo taken on a phone", portrait.width, portrait.height),
				p("Three roles, one team."),
				h2("The process, step by step"),
				p("Twelve steps; you are involved in each."),
				step("Discovery.", "We map goals, audience and constraints together."),
				step("Direction for content, design and technology that fits your goals and the reality of your team.", "You decide based on that map."),
				step("A step without a bold lead, typed as one run-on paragraph the way editors do in a hurry."),
				...Array.from({ length: 9 }, (_, i) => step(`Stage ${i + 4}.`, "You get feedback after every session.")),
			];
		case "services":
			return [
				h2("Three ways to work with us"),
				p("Different starting points, one way of working."),
				h3("Start from scratch · New brands"),
				p("For teams that want to understand their audience first."),
				h3("Redesign, content migration & search engine optimisation · Established companies, non-profits and public institutions that need to move platforms"),
				p("For teams that already have the material and need to connect it into one consistent story, from the home page to the smallest help article, the newsletter and the sales deck."),
				h3("Sprint · Two weeks"),
				h3("Custom"),
				p(`Ask at ${EMAIL}.`),
				h2("Pricing"),
				h3("Does the price depend on scope, timeline and the number of workshops we choose after the first conversation?"),
				p("We agree the details in the first conversation."),
			];
		case "team":
			return [
				h2("The people you will work with"),
				p("One lead, one specialist and one contact for everything else."),
				h3("Prof. Dr. Maximiliane Österreicher-Hohenzollern · Founder, Managing Director & Head of Strategy and Client Partnerships"),
				p("Fifteen years of leading projects for companies of every size, three of them abroad."),
				p("How we work: one lead from start to finish."),
				h3("Dr. An Vo · Designer"),
				image(DELETED, "A photo deleted from the library"),
				p("The portrait was deleted from the library."),
				h3("Someone without a role"),
				p("No role and no photo."),
				h3("Zoë · Engineer"),
				h3("Madonna"),
				image(portrait.src, "Portrait", portrait.width, portrait.height),
				// Names typed on a Mac or pasted from a PDF are often NFD: the accent is a separate code point.
				h3("Zoë Müller-Åström · Mentor".normalize("NFD")),
				image(panorama.src, "A wide banner image", panorama.width, panorama.height),
				p("The portrait is a landscape image."),
				h2("How we work"),
				step("One lead, start to finish.", "You work with the same person throughout."),
			];
		case "stories":
			return [
				h2("From seven disconnected campaigns to one consistent and honest story"),
				p("A retail client*, 40 people."),
				h3("Starting point"),
				p("Five microsites and two agencies."),
				h3("Eight workshops with the whole team and a shared notebook full of questions"),
				p("In the workshops we looked at each campaign with one question: where did customers recognise you most?"),
				h3("Finding the thread"),
				h3("Write"),
				p(`Final draft: ${LINK}`),
				h3("Outcome"),
				p("A new site written by the team itself over six drafts, and a list of the pages they really need, each with an answer to “why does this exist”."),
				h2("From questions to a direction"),
				image(portrait.src, "Portrait", portrait.width, portrait.height),
				p("A startup*, 6 people."),
				h3("Outcome"),
				p("A first landing page."),
				h2("About these stories"),
				p("*Both stories are illustrative examples."),
			];
		case site.pages.contact:
			return [
				h2("What happens after you send the form"),
				step("You send the form.", "A few basics are enough."),
				step("We reply within two working days by email, chat or phone, whichever you chose in the form."),
				h2("Frequently asked questions"),
				h3("If we already have a brand, a half-finished site on another platform and a launch date fixed by the board, should we start now or wait until the content is final?"),
				p("Any stage has a sensible starting point."),
				h3("Do you work remotely?"),
				p(`Yes. Dates and links arrive by email, for example ${LINK}`),
				h3("Price?"),
				h3("How are stakeholders kept up to date?"),
				p("A progress report after every stage."),
			];
		default:
			return [
				h2("Which personal data the contact form collects and what it is used for"),
				bullet("Name, email, phone number, company and message"),
				bullet(`Contact about personal data: ${EMAIL}`),
				bullet(`Full text: ${LINK}`),
				h2("Your rights"),
				p("You have the right to be informed, to consent, to access, to withdraw consent, to erasure, to restrict processing, to data portability, to object, to complain and to claim compensation."),
			];
	}
}

const LONG_TITLES: Record<string, string> = {
	[site.pages.home]: "Start from the foundation: understand your audience first, then tell your story, with people who listen",
	team: "The strategists, designers, engineers and everyone else you will work with",
	stories: "Client stories: the process, the lessons and the real outcomes",
};

function pick<T>(mode: DataMode, worst: T, empty: T, one: T) {
	return mode === "worst" ? worst : mode === "empty" ? empty : one;
}

/** Shrinks worst-case content to one of each thing: one section, one card or step, one list item. */
function oneOfEach(content: ReturnType<typeof worstContent>) {
	const out: typeof content = [];
	let sections = 0;
	let cards = 0;
	let lists = 0;
	for (const b of content) {
		const style = "style" in b ? b.style : undefined;
		if (style === "h2" && ++sections > 1) break;
		if (style === "h3") cards++;
		if ("listItem" in b) lists++;
		// Keep everything up to the end of the first card; drop the second card onward and every list item after the first.
		if (cards > 1 || lists > 1) continue;
		out.push(b);
	}
	return out;
}

function menuItem(label: string, url: string, titleAttr?: string, target?: string): MenuItem {
	return { id: key(), label, url, titleAttr, target, children: [] };
}

function blockEntry(slug: string, data: Partial<BlockEntry["data"]>): BlockEntry {
	return { id: slug, data: { id: slug, slug, status: "published", title: "", ...data }, edit: {} } as unknown as BlockEntry;
}

function postEntry(i: number, data: Partial<PostEntry["data"]>): PostEntry {
	return {
		id: `post-${i}`,
		data: { id: `wc-post-${i}`, slug: `post-${i}`, status: "published", title: "", publishedAt: new Date(Date.UTC(2026, 10, 30 - i)), ...data },
		edit: {},
	} as unknown as PostEntry;
}

const term = (label: string) => ({ id: key(), name: "category", slug: key(), label, children: [], locale: site.locale, translationGroup: null });

export function fixtures(mode: DataMode) {
	const worstPosts = [
		postEntry(1, {
			title: "The right moment to start a website project: before the rebrand, during it, or only once the launch date is fixed?",
			excerpt: LONG_EXCERPT,
			featured_image: media(panorama.src, "A wide banner image", panorama.width, panorama.height),
		}),
		postEntry(2, { title: "10 habits of teams that keep their site up to date" }),
		postEntry(3, { title: "Launch", excerpt: "Short.", featured_image: media(portrait.src, "Portrait", portrait.width, portrait.height) }),
		postEntry(4, { title: "The featured image was deleted", excerpt: "This post's image is no longer in the library.", featured_image: media(DELETED, "Deleted image", 1600, 1200) }),
		postEntry(5, {
			title: "Checklist for WCAG/GDPR/ePrivacy/Core Web Vitals in 2027–2028",
			excerpt: `Download the PDF at ${LINK}`,
			featured_image: media(square.src, "Illustration", square.width, square.height),
		}),
	];
	const posts = pick(mode, worstPosts, [], [worstPosts[0]!]);

	return {
		site: pick(
			mode,
			{
				title: `${site.name} · Strategy, design & engineering`,
				tagline: "A studio for brands, websites and digital products: strategy, design and engineering under one roof. Contact: " + EMAIL,
			},
			{ title: site.name, tagline: "" },
			{ title: site.name, tagline: "A studio for brands and websites." },
		),

		menus: {
			primary: pick(
				mode,
				[
					menuItem("About & approach", "/about"),
					menuItem("Services", "/services"),
					menuItem("Team", "/team"),
					menuItem("Client stories", "/stories"),
					menuItem("Blog / Resources", paths.blog),
					menuItem("Frequently asked questions", paths.contact),
					menuItem("Contact", paths.contact),
				],
				[],
				[menuItem("Contact", paths.contact)],
			),
			footer: pick(
				mode,
				[
					menuItem("Contact", paths.contact),
					menuItem("Privacy & cookie policy", paths.privacy),
					menuItem("Terms and conditions of service", paths.privacy),
					menuItem("Chat: a long channel name", "https://chat.example.com/starter", undefined, "_blank"),
					menuItem(EMAIL, `mailto:${EMAIL}`),
				],
				[],
				[menuItem("Contact", paths.contact)],
			),
			explore: pick(
				mode,
				[
					menuItem("About & approach", "/about", "What we believe, how that differs from a typical agency, and why your team stays in charge of its own story"),
					menuItem("Services", "/services"),
					menuItem("The strategists, designers, engineers and everyone else you will work with", "/team", "Who"),
					menuItem("Client stories", "/stories", "The process and real outcomes"),
					menuItem("Blog", paths.blog, "Posts", "_blank"),
				],
				[],
				[menuItem("Services", "/services", "The stages")],
			),
		},

		blocks: {
			"nav-cta": blockEntry("nav-cta", {
				title: "Header button",
				button_label: pick(mode, "Book your first 30-minute call", undefined, "Book"),
			}),
			"home-hero": blockEntry("home-hero", {
				title: "Hero button",
				button_label: pick(mode, "Book your first conversation with the lead strategist of the studio", undefined, "Book"),
			}),
			pillars: blockEntry("pillars", {
				title: pick(mode, "The five pillars of every project, from understanding the audience to telling the story", "Five pillars", "Pillars"),
				items: pick(
					mode,
					[
						bullet("Discovery"),
						bullet("Leading the project and managing time around a busy calendar"),
						bullet("Strategy"),
						bullet("An honest story"),
						bullet("Workshops & 1:1 sessions"),
						bullet("Support"),
					],
					[],
					[bullet("Discovery")],
				) as BlockEntry["data"]["items"],
			}),
			promo: blockEntry("promo", {
				title: pick(mode, "Where is your project today, and which pillar should you start with first?", "Promo", "Promo"),
				eyebrow: pick(mode, "Two minutes · No sign-up · Nothing to install", undefined, "2 minutes"),
				body: pick(mode, "Five short questions to see what you already have and where to start. No grading, no sign-up, no right or wrong answers.", undefined, "Five questions."),
				button_label: pick(mode, "Tell us about your project right now", undefined, "Start"),
			}),
			explore: blockEntry("explore", { title: pick(mode, "Find out more about how we work with teams like yours", "Explore", "Explore") }),
			"latest-posts": blockEntry("latest-posts", {
				title: pick(mode, "Latest posts on strategy, design and running a website", "Latest posts", "Latest posts"),
				button_label: pick(mode, "View all posts on strategy, design and engineering", undefined, "View all"),
			}),
			"closing-cta": blockEntry("closing-cta", {
				title: pick(mode, "Next step: a conversation to understand what you need", "Next step", "Next step"),
				body: pick(mode, "One conversation to understand what you need, explain how we work and see whether we are a good fit. You decide; there is no pressure.", undefined, "One conversation."),
				button_label: pick(mode, "Book your first 30-minute call", undefined, "Book"),
			}),
			"blog-intro": blockEntry("blog-intro", {
				title: pick(mode, "Blog: strategy, design and the steps of a website project", "Blog", "Blog"),
				eyebrow: pick(mode, "Blog / Resources / Guides for teams", undefined, "Blog"),
				body: pick(mode, LONG_LEAD, undefined, "Posts."),
			}),
		} satisfies Record<string, BlockEntry | null>,

		page(real: PageEntry): PageEntry {
			const content = worstContent(real.id);
			const worstCover: Record<string, ReturnType<typeof media> | undefined> = {
				services: media(panorama.src, "A wide banner image", panorama.width, panorama.height),
				team: media(portrait.src, "A portrait photo taken on a phone", portrait.width, portrait.height),
				stories: media(DELETED, "An image deleted from the library", 1600, 1200),
				about: media(square.src, "Illustration", square.width, square.height),
			};
			const data = pick(
				mode,
				{
					title: LONG_TITLES[real.id] ?? `${real.data.title}: what clients and their teams usually ask`,
					lead: real.id === site.pages.privacy ? undefined : LONG_LEAD,
					cover: worstCover[real.id],
					content,
				},
				{ title: real.data.title, lead: undefined, cover: undefined, content: [] },
				{ title: real.data.title, lead: "One sentence.", cover: real.data.cover, content: oneOfEach(content) },
			);
			return { ...real, data: { ...real.data, ...data } } as PageEntry;
		},

		posts,
		nextCursor: mode === "worst" ? "worst-2" : undefined,

		post(real: PostEntry): PostEntry {
			const data = pick(
				mode,
				{
					title: "Launch day: the “show” your team will remember, and the hard questions stakeholders usually ask",
					publishedAt: null,
					terms: { category: [term("Launch"), term("Budgets & procurement"), term("Strategy")] },
					featured_image: media(panorama.src, "A wide banner image", panorama.width, panorama.height),
					content: [
						p(`A PDF of this post is at ${LINK}. Send questions to ${EMAIL}.`),
						h2("Three questions almost every kick-off has, and how to prepare without a script"),
						step("Tell us about your company.", "Do not read out the brief."),
						quote("You are not there to show off, nor to be modest."),
					],
				},
				{ title: real.data.title, publishedAt: null, terms: {}, featured_image: undefined, excerpt: undefined, content: [] },
				{ title: real.data.title, terms: { category: [term("Launch")] }, content: [p("One paragraph.")] },
			);
			return { ...real, data: { ...real.data, ...data } } as PostEntry;
		},
	};
}
