# Agent notes

## Live demo

[https://demo.dashcommerce.dev](https://demo.dashcommerce.dev) is the **Railway** deployment of this repository.

| | |
|---|---|
| Railway project | `dashcommerce demo` |
| Railway service | `starter` |
| Git source | `emdashCommerce/dashcommerce-demo` branch `main` |
| Runtime | Node (`@astrojs/node` standalone) |

Railway builds with `npm ci --legacy-peer-deps && npm run build` (`astro build` for the Node adapter) and starts with `HOST=0.0.0.0 npm start` (`node ./dist/server/entry.mjs`). See `railway.json`.

Do **not** confuse this with:

- **`emdashCommerce/starter`** - older starter repo. The live demo no longer deploys from there.
- **The Cloudflare Worker** in this repo (`src/worker.ts`, `npm run build:cf` / `npm run cf:deploy`). That is a separate Workers + D1 target. It is not what serves `demo.dashcommerce.dev`.

Storefront templates (`?template=calm|bold|precision`) are selected in this repo and persist in the `dc_template` cookie. They restyle the same routes; they do not change commerce behaviour.
