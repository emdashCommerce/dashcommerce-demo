/**
 * Static catalogue photos for the demo storefront.
 *
 * Seeded CMS media (`$media.file` in `.emdash/seed.json`) is the source of
 * truth once EmDash has ingested it. These `/demo-media/` URLs are the
 * fallback so cards, menus, heroes and journal covers still show a real
 * photograph of the item when the database has no media yet.
 *
 * Attribution: `public/demo-media/ATTRIBUTION.md`.
 */

export const DEMO_MEDIA = "/demo-media";

export type DemoPhoto = { src: string; alt: string };
export type ProductPhoto = DemoPhoto & { gallery: string[] };

export const PRODUCT_PHOTOS: Record<string, ProductPhoto> = {
	"enamel-mug": {
		src: `${DEMO_MEDIA}/enamel-mug.jpg`,
		gallery: [
			`${DEMO_MEDIA}/enamel-mug.jpg`,
			`${DEMO_MEDIA}/enamel-mug-detail.jpg`,
			`${DEMO_MEDIA}/enamel-mug-lifestyle.jpg`,
		],
		alt: "Speckled white enamel camping mug with a black rim",
	},
	"graphic-tee": {
		src: `${DEMO_MEDIA}/logo-tee.jpg`,
		gallery: [`${DEMO_MEDIA}/logo-tee.jpg`],
		alt: "Person wearing a white crew-neck logo t-shirt",
	},
	"starter-bundle": {
		src: `${DEMO_MEDIA}/starter-bundle.jpg`,
		gallery: [`${DEMO_MEDIA}/starter-bundle.jpg`],
		alt: "Stacked kraft gift boxes for the starter bundle",
	},
	"partner-good": {
		src: `${DEMO_MEDIA}/partner-good.jpg`,
		gallery: [`${DEMO_MEDIA}/partner-good.jpg`],
		alt: "Tan leather messenger bag from a partner maker",
	},
	"monthly-box": {
		src: `${DEMO_MEDIA}/monthly-box.jpg`,
		gallery: [`${DEMO_MEDIA}/monthly-box.jpg`],
		alt: "Hands taping a cardboard subscription box",
	},
	"design-templates": {
		src: `${DEMO_MEDIA}/design-templates.jpg`,
		gallery: [`${DEMO_MEDIA}/design-templates.jpg`],
		alt: "Laptop showing a design-system interface",
	},
};

export const CATEGORY_PHOTOS: Record<string, DemoPhoto> = {
	"/category/physical-goods": {
		src: `${DEMO_MEDIA}/physical-goods.jpg`,
		alt: "Kitchen of well-made everyday objects",
	},
	"/category/digital-downloads": {
		src: `${DEMO_MEDIA}/digital-downloads.jpg`,
		alt: "Laptop on a desk for digital downloads",
	},
	"/category/subscriptions": {
		src: `${DEMO_MEDIA}/monthly-box.jpg`,
		alt: "Hands taping a cardboard subscription box",
	},
	"/category/bundles": {
		src: `${DEMO_MEDIA}/bundles.jpg`,
		alt: "Stacked kraft boxes for bundles",
	},
};

export const POST_PHOTOS: Record<string, DemoPhoto> = {
	"the-craft-of-enamel": {
		src: `${DEMO_MEDIA}/enamel-mugs-toast.jpg`,
		alt: "Two enamel mugs clinked together over a fire",
	},
	"why-we-ship-monthly-boxes": {
		src: `${DEMO_MEDIA}/monthly-box.jpg`,
		alt: "Hands taping a cardboard subscription box",
	},
	"in-defense-of-the-logo-tee": {
		src: `${DEMO_MEDIA}/logo-tee.jpg`,
		alt: "White logo t-shirt",
	},
	"how-to-pick-a-subscription-box": {
		src: `${DEMO_MEDIA}/starter-bundle.jpg`,
		alt: "Stacked subscription gift boxes",
	},
	"the-quiet-return-of-the-digital-download": {
		src: `${DEMO_MEDIA}/design-templates.jpg`,
		alt: "Design files on a laptop",
	},
	"the-gifting-guide-for-people-who-dont-do-gifts": {
		src: `${DEMO_MEDIA}/gifting.jpg`,
		alt: "Kraft gift box tied with a ribbon",
	},
};

export const HERO_PHOTOS: Record<string, DemoPhoto> = {
	"slide-new-arrivals": {
		src: `${DEMO_MEDIA}/shop-collection.jpg`,
		alt: "Clothing and goods on a shop rail",
	},
	"slide-digital-goods": {
		src: `${DEMO_MEDIA}/design-templates.jpg`,
		alt: "Design work on a laptop",
	},
	"slide-subscriptions": {
		src: `${DEMO_MEDIA}/monthly-box.jpg`,
		alt: "Hands taping a cardboard subscription box",
	},
};

export function productPhoto(slug: string | undefined | null): ProductPhoto | null {
	if (!slug) return null;
	return PRODUCT_PHOTOS[slug] ?? null;
}

export function productGallerySrcs(slug: string | undefined | null): string[] {
	return productPhoto(slug)?.gallery ?? [];
}

export function categoryPhoto(href: string | undefined | null): DemoPhoto | null {
	if (!href) return null;
	const path = href.split("?")[0] ?? href;
	return CATEGORY_PHOTOS[path] ?? null;
}

export function postPhoto(slug: string | undefined | null): DemoPhoto | null {
	if (!slug) return null;
	return POST_PHOTOS[slug] ?? null;
}

export function heroPhoto(slug: string | undefined | null): DemoPhoto | null {
	if (!slug) return null;
	return HERO_PHOTOS[slug] ?? null;
}
