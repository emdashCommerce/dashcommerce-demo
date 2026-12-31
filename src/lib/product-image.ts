import type { MediaValue } from "emdash";
import { productPhoto } from "./demo-media";

/** CMS image field: a MediaValue, a bare URL, or nothing. */
export type CatalogImage = string | MediaValue;

/**
 * First real photo on a product entry. Featured wins, then the first
 * gallery slot, then the demo catalogue fallback for that slug so cards
 * never fall back to an icon.
 */
export function pickProductImage(
	data:
		| {
				featured_image?: CatalogImage | null;
				gallery_2?: CatalogImage | null;
				slug?: string | null;
		  }
		| null
		| undefined,
	slug?: string,
): CatalogImage | null {
	if (data?.featured_image) return data.featured_image;
	if (data?.gallery_2) return data.gallery_2;
	const key = slug ?? data?.slug ?? undefined;
	return productPhoto(key)?.src ?? null;
}
