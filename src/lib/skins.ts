/**
 * Demo skins menu.
 *
 * Core ships Calm, Bold and Precision. Shop.astro applies the active skin
 * with getActiveSkin and SkinHead. This helper only builds the header menu:
 * `?skin=<id>` previews a look (admins always; anyone when allowSkinPreview
 * is on). `?skin=default` clears the preview.
 */
import {
	BUILTIN_SKINS,
	SKIN_PREVIEW_PARAM,
	type ActiveSkin,
} from "@dashcommerce/core/astro";

export const DEFAULT_SKIN_ID = "default";

export interface SkinMenuItem {
	id: string;
	name: string;
	blurb: string;
	swatch: [string, string, string];
}

export const SKIN_MENU: SkinMenuItem[] = [
	{
		id: DEFAULT_SKIN_ID,
		name: "Obsidian (original)",
		blurb: "Dark gold storefront",
		swatch: ["#0b0b0b", "#f0ece3", "#c8a46e"],
	},
	...BUILTIN_SKINS.map((s) => ({
		id: s.manifest.id,
		name: s.manifest.name,
		blurb: s.manifest.description ?? "",
		swatch: s.manifest.swatch,
	})),
];

/** Link that previews a skin and lands on the current page. */
export function skinHref(url: URL, id: string): string {
	const u = new URL(url.pathname + url.search, "http://x");
	u.searchParams.set(SKIN_PREVIEW_PARAM, id);
	return `${u.pathname}${u.search}`;
}

export function activeSkinMenuId(skin: ActiveSkin | null | undefined): string {
	return skin?.id ?? DEFAULT_SKIN_ID;
}
