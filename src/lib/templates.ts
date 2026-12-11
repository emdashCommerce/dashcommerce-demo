/**
 * Storefront templates.
 *
 * The default storefront ("original") is the dark Obsidian Market theme in
 * `src/styles/global.css`. The templates below restyle the same markup:
 * `Shop.astro` puts `data-template="<id>"` on <html> and
 * `src/styles/templates/*.css` take over from there. Content, URLs, titles,
 * structured data and every commerce island stay exactly the same.
 *
 * A visitor picks a template with `?template=<id>` (the Templates menu in the
 * header links to these). The choice is kept in a cookie so it follows them
 * across pages; `?template=original` clears it.
 */
import type { AstroCookies } from "astro";

export interface StoreTemplate {
	id: string;
	name: string;
	/** One line for the Templates menu. */
	blurb: string;
	/** Google Fonts css2 query (families only), loaded when active. */
	fonts?: string;
	/** Swatches for the menu preview: ground, ink, accent. */
	swatch: [string, string, string];
}

export const ORIGINAL_ID = "original";
export const TEMPLATE_COOKIE = "dc_template";
export const TEMPLATE_PARAM = "template";

export const STORE_TEMPLATES: StoreTemplate[] = [
	{
		id: ORIGINAL_ID,
		name: "Obsidian (original)",
		blurb: "Dark gold storefront",
		swatch: ["#0b0b0b", "#f0ece3", "#c8a46e"],
	},
	{
		id: "calm",
		name: "Calm shelf",
		blurb: "A light shop with warm grey shelves",
		fonts:
			"family=Inter:wght@400;500;600;700&family=Nunito+Sans:opsz,wght@6..12,300;6..12,400;6..12,600",
		swatch: ["#f3f2ed", "#121218", "#ffb020"],
	},
	{
		id: "bold",
		name: "Bold blocks",
		blurb: "Colour tiles with hard black outlines",
		fonts: "family=Archivo:wdth,wght@62..125,400..900",
		swatch: ["#ffe14d", "#111111", "#ff5c8a"],
	},
	{
		id: "precision",
		name: "Dark precision",
		blurb: "A dark storefront with hairline borders",
		fonts:
			"family=Inter:wght@400;500;600&family=Inter+Tight:wght@500;600;700&family=JetBrains+Mono:wght@400;500",
		swatch: ["#0a0a0b", "#ededf0", "#c6f36d"],
	},
];

const VALID = new Set(STORE_TEMPLATES.map((t) => t.id));

/**
 * Resolve the active template for a request and keep the cookie in sync.
 * Returns `null` for the original theme.
 */
export function resolveTemplate(
	url: URL,
	cookies: AstroCookies,
): StoreTemplate | null {
	const fromQuery = url.searchParams.get(TEMPLATE_PARAM);
	let id: string | undefined;
	if (fromQuery !== null && VALID.has(fromQuery)) {
		id = fromQuery;
		try {
			if (id === ORIGINAL_ID) {
				cookies.delete(TEMPLATE_COOKIE, { path: "/" });
			} else {
				cookies.set(TEMPLATE_COOKIE, id, {
					path: "/",
					maxAge: 60 * 60 * 24 * 365,
					sameSite: "lax",
					secure: url.protocol === "https:",
				});
			}
		} catch {
			// Response already sent (shouldn't happen in layouts); ignore.
		}
	} else {
		const c = cookies.get(TEMPLATE_COOKIE)?.value;
		if (c && VALID.has(c)) id = c;
	}
	if (!id || id === ORIGINAL_ID) return null;
	return STORE_TEMPLATES.find((t) => t.id === id) ?? null;
}

/** Link that switches to a template and lands on the current page. */
export function templateHref(url: URL, id: string): string {
	const u = new URL(url.pathname + url.search, "http://x");
	u.searchParams.set(TEMPLATE_PARAM, id);
	return `${u.pathname}${u.search}`;
}

/** The same URL with the template switch removed (for canonical / og:url). */
export function stripTemplateParam(href: string): string {
	try {
		const u = new URL(href);
		if (!u.searchParams.has(TEMPLATE_PARAM)) return href;
		u.searchParams.delete(TEMPLATE_PARAM);
		return u.toString();
	} catch {
		return href;
	}
}
