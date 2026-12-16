/**
 * Single store or multi-vendor marketplace.
 *
 * Set STORE_MODE=marketplace on a deployment to turn on the vendor pages
 * (/sell, /vendor/dashboard) and the "Sell with us" links. Payouts and
 * vendor accounts are core's: turn on "Enable multi-vendor marketplace"
 * under DashCommerce → Settings and invite vendors from the Vendors page.
 */
import { MARKETPLACE_CONTACT_EMAIL, STORE_MODE } from "astro:env/server";

export const IS_MARKETPLACE = STORE_MODE === "marketplace";

/** Address vendor applications go to, or null when none is set. */
export const MARKETPLACE_CONTACT = MARKETPLACE_CONTACT_EMAIL?.trim() || null;
