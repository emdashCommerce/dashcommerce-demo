# Agent notes

## Live demo

[https://demo.dashcommerce.dev](https://demo.dashcommerce.dev) is the **Railway** deployment of this repository.

| | |
|---|---|
| Railway project | `dashcommerce demo` |
| Railway service | `starter` |
| Git source | `emdashCommerce/dashcommerce-demo` branch `main` |
| Runtime | Node (`@astrojs/node` standalone) |

Railpack runs `npm install` before `buildCommand`, using `legacy-peer-deps=true` from `.npmrc` (needed for the `wrangler` / `@cloudflare/workers-types` peer conflict). Railway then runs `npm run build` (`astro build` for the Node adapter) and starts with `HOST=0.0.0.0 npm start` (`node ./dist/server/entry.mjs`). See `railway.json`. Do not put `npm ci` or `npm install` in `buildCommand`; Railpack already mounted `/app/node_modules`, and a second install can fail with `EBUSY` on `/app/node_modules/.astro`.

Do **not** confuse this with:

- **`emdashCommerce/starter`** - older starter repo. The live demo no longer deploys from there.
- **The Cloudflare Worker** in this repo (`src/worker.ts`, `npm run build:cf` / `npm run cf:deploy`). That is a separate Workers + D1 target. It is not what serves `demo.dashcommerce.dev`.

Storefront skins (`?skin=calm|bold|precision`) are core's built-in looks. The layout applies the active skin via `getActiveSkin` and `SkinHead`. Preview is kept in the `dc_skin` cookie. They restyle the same routes; they do not change commerce behaviour. Admins pick a store-wide skin on the Appearance page. The demo header still offers a Skins menu that uses `?skin=` so visitors can try each look (needs the `allowSkinPreview` setting, which is meant for demo stores).

## Marketplace deployment

[https://marketplace.dashcommerce.dev](https://marketplace.dashcommerce.dev) is a second Railway service (`marketplace`) in the same project, built from the same `main` branch with `STORE_MODE=marketplace`. It has its own Railway Postgres (reached over the private network with `DATABASE_SSL=disable`), so its catalogue, vendors and settings are separate from the demo's. Media goes to the Cloudflare R2 bucket `dashcommerce-marketplace-media` through the `S3_*` variables (endpoint `https://<account>.r2.cloudflarestorage.com`, region `auto`), with an R2 key that can only reach that bucket.

`STORE_MODE=marketplace` adds `/sell`, the "Sell with us" header link and a "Sell" footer column. `/vendor/dashboard` (where core's vendor emails link) exists in both modes and is `noindex`. Set `MARKETPLACE_CONTACT_EMAIL` to put an "Apply to sell" button on `/sell`. Vendor payouts are core's: turn on "Enable multi-vendor marketplace" in DashCommerce → Settings, then invite vendors from the Vendors page.

The accepted-payments row (footer, cart, checkout) is `src/components/PaymentLogos.astro`; it follows the `paymentProvider` setting. Marks and per-provider methods are in `src/lib/payment-marks.ts`.
