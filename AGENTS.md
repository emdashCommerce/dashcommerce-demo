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
