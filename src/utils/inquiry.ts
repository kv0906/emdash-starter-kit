import site from "../../site.config.mjs";

export function canSendInquiry(env: Pick<Cloudflare.Env, "TURNSTILE_SITE_KEY" | "TURNSTILE_SECRET_KEY" | "NOTION_TOKEN" | "NOTION_DATA_SOURCE_ID">) {
	return [env.TURNSTILE_SITE_KEY, env.TURNSTILE_SECRET_KEY, env.NOTION_TOKEN, env.NOTION_DATA_SOURCE_ID].every(value => value?.trim());
}

export interface Inquiry {
	name: string;
	email: string;
	phone: string;
	company: string;
	message: string;
}

/** Reads the contact form. Returns null when a required field is missing or malformed. */
export function readInquiry(get: (name: string) => string): Inquiry | null {
	const name = get("name");
	const email = get("email");
	if (!name || !/^\S+@\S+\.\S+$/.test(email)) return null;
	return { name, email, phone: get("phone"), company: get("company"), message: get("message") };
}

const text = (value: string) => [{ text: { content: value.slice(0, 2000) } }];

/** Notion page properties for one inquiry; property names come from site.config.mjs › inquiry.notion. */
export function notionProperties(inquiry: Inquiry, names: typeof site.inquiry.notion = site.inquiry.notion) {
	return {
		[names.name]: { title: text(inquiry.name) },
		[names.email]: { email: inquiry.email },
		[names.phone]: { phone_number: inquiry.phone || null },
		[names.company]: { rich_text: text(inquiry.company) },
		[names.message]: { rich_text: text(inquiry.message) },
		[names.consent]: { checkbox: true },
	};
}
