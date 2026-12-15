import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { getEmDashEntry } from "emdash";
import site from "../../../site.config.mjs";
import { canSendInquiry, notionProperties, readInquiry } from "../../utils/inquiry";

const failure = (status: number, message?: string) => Response.json({ ok: false, message }, { status });

export const POST: APIRoute = async ({ request }) => {
	const { entry } = await getEmDashEntry("forms", "inquiry");
	if (!entry) return failure(503);
	const copy = entry.data;
	const form = await request.formData().catch(() => null);
	if (!form) return failure(400, copy.invalid);
	const get = (name: string) => String(form.get(name) ?? "").trim();

	if (get("website")) return failure(400, copy.invalid);

	const inquiry = readInquiry(get);
	if (!inquiry) return failure(400, copy.incomplete);
	if (get("consent") !== "yes") {
		return failure(400, copy.consent_error);
	}

	if (!canSendInquiry(env)) return failure(503, copy.unavailable);
	const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
		method: "POST",
		body: new URLSearchParams({
			secret: env.TURNSTILE_SECRET_KEY,
			response: get("cf-turnstile-response"),
			remoteip: request.headers.get("CF-Connecting-IP") ?? "",
		}),
	}).catch(() => null);
	const verdict: unknown = verify?.ok && await verify.json().catch(() => null);
	if (!verdict || typeof verdict !== "object" || !("success" in verdict) || verdict.success !== true) {
		return failure(400, copy.verification_error);
	}

	const res = await fetch("https://api.notion.com/v1/pages", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${env.NOTION_TOKEN}`,
			"Notion-Version": site.inquiry.notionVersion,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ parent: { data_source_id: env.NOTION_DATA_SOURCE_ID }, properties: notionProperties(inquiry) }),
	}).catch(() => null);
	const saved: unknown = res?.ok && await res.json().catch(() => null);
	if (!saved || typeof saved !== "object" || !("object" in saved) || saved.object !== "page" || !("id" in saved) || typeof saved.id !== "string" || !saved.id.trim()) {
		console.error("[inquiry] Notion did not confirm creation", res?.status);
		return failure(502, copy.send_error);
	}
	return Response.json({ ok: true, message: copy.success });
};
