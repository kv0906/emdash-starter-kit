import { defineMiddleware } from "astro:middleware";
import site from "../site.config.mjs";
import { guardContentSlugs } from "./utils/content-slugs";

const { blog, contact, quiz } = site.routes;
const publicPages = new Set(["/", "/[slug]", `/${blog}`, `/${blog}/[slug]`, `/${contact}`, `/${quiz}`]);
/** Routes that are not CMS pages, so EmDash's sitemap does not know them. */
const sitemapExtras = [`/${blog}`, ...(site.modules.quiz ? [`/${quiz}`] : [])];

export const onRequest = defineMiddleware(async ({ url, request, cache, routePattern, locals }, next) => {
	if (locals.emdash && (request.method === "POST" || request.method === "PUT")) {
		guardContentSlugs(locals.emdash, request.method, routePattern);
	}
	const response = await next();
	if (cache?.enabled && publicPages.has(routePattern)) {
		// Finish rendering nested blocks so every CMS tag reaches the CDN before headers go out.
		const body = await response.arrayBuffer();
		const anonymous = request.method === "GET" && !url.search && !locals.user &&
			!request.headers.has("cookie") && !request.headers.has("authorization");
		const shareable = response.status === 200 && !response.headers.has("set-cookie") &&
			!/(private|no-store|no-cache)/i.test(response.headers.get("cache-control") ?? "");
		cache.set(anonymous && shareable ? { maxAge: 60 } : false);
		return new Response(body.byteLength ? body : null, response);
	}

	// Keep EmDash's publication and noindex filtering, including image metadata.
	if (request.method !== "GET" || url.pathname !== "/sitemap-pages.xml" || !response.ok) return response;

	const xml = await response.text();
	const pages = sitemapExtras
		.map((path) => `  <url><loc>${url.origin}${path}</loc></url>`)
		.join("\n");
	const body = xml
		.replace(`/${site.pages.home}</loc>`, "/</loc>")
		.replace("</urlset>", `${pages}\n</urlset>`);
	return new Response(body, { headers: response.headers });
});
