import type { MediaValue } from "emdash";

/** CMS image field: a MediaValue, a bare URL, or nothing. */
export type CatalogImage = string | MediaValue;

/**
 * First real photo on a product entry. Featured wins, then the first
 * gallery slot. Used so cards, the home grid, and the PDP all agree.
 */
export function pickProductImage(data: {
	featured_image?: CatalogImage | null;
	gallery_2?: CatalogImage | null;
} | null | undefined): CatalogImage | null {
	if (!data) return null;
	return data.featured_image ?? data.gallery_2 ?? null;
}
