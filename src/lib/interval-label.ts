/**
 * A subscription's billing period in words: "month", "3 months".
 * Used after "/" or "every" in the customer portal.
 *
 * Local copy of `@dashcommerce/core`'s `src/subscriptions/interval-label.ts`.
 * Core 0.6.0's SubscriptionPortalIsland imports that file, but the npm
 * package only publishes `src/astro`, so the build cannot resolve it.
 */
export function intervalLabel(interval: string, count = 1): string {
	return count > 1 ? `${count} ${interval}s` : interval;
}
