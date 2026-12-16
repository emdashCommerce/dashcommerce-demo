# EmDash Patch Required for DashCommerce

This directory contains patches that must be applied to EmDash for DashCommerce to function correctly.

Patches are version-exact (Bun `patchedDependencies` keys include the resolved version). We currently ship:

| EmDash | Patch |
|---|---|
| 1.8.0 | `patches/emdash@1.8.0.patch` |

Patches target hashed dist filenames, so they only apply to that exact version. Every EmDash release renames these chunks, patch releases included (1.3.0 to 1.3.1 renamed `routes-*` and `http-route-dispatch-*`), so `emdash@1.8.1` will not pick up the 1.8.0 patch. When the installed EmDash is in the supported range but has no shipped patch, DashCommerce prints a loud warning in the dev/build terminal (from `dashcommerce()` in `astro.config`) and again at plugin init.

The 1.8.0 patch also guards `PluginStorageRepository` JSON parsing (`dist/context-*.mjs` and the matching TypeScript source). On Neon Postgres `_plugin_storage.data` is `jsonb`, so `pg` already returns an object; unconditional `JSON.parse(row.data)` throws `SyntaxError: "[object Object]" is not valid JSON` and 500s `cart/shipping-methods` and `admin/shipping`.

This repo applies the matching file on npm install via `postinstall` (`patch -p1`), which is how Railway builds it. Bun users can use `patchedDependencies` instead.

## Why Patches Are Required

DashCommerce requires one EmDash fix for most routes, and optionally a legacy body patch:

### 1. Webhook raw body (preferred: declared route - no EmDash patch)

`POST checkout/webhook` declares `request: { body: "text" }` so the exact payload is available as
`routeCtx.input` for HMAC verification. This is the supported EmDash pattern (see
[Plugin API routes → Webhook signature verification](https://docs.emdashcms.com/plugins/creating-plugins/api-routes)).

### 1b. Request Body Cloning (`request.clone()`) - legacy hosts only

If an older DashCommerce build has not yet declared the webhook body, EmDash's default JSON parse
consumes the stream and breaks `request.clone().text()`. The patch preserves the original request body by parsing a clone. EmDash 1.8 uses
`readRequestText(request.clone(), ...)` so its request-size limit remains enforced.

On 1.8.x this lives in `dist/routes-*.mjs` (the hash changes per version).

### 2. Raw Response Passthrough

EmDash wraps plugin route responses in `apiSuccess()`, which serializes Response objects to `{}`. DashCommerce handlers return raw Response objects (cart `Set-Cookie`, webhook `200`, redirects).

EmDash 1.x's official `response: "raw"` path is **not** a substitute: it requires `pluginResponse()` and strips `Set-Cookie` through a header allowlist.

**Fix**: If `result.data` duck-types as a Web `Response` (`status`, `clone`, `headers.get`), return it directly. Do not use `instanceof Response` - that fails across realms. Do not set `response: "raw"` on DashCommerce routes: the official 1.x raw path strips `Set-Cookie`.

On 1.8.x dispatch lives in `dist/http-route-dispatch-*.mjs` (hashed per version).

## Applying the Patch

### npm (this repo / Railway)

```sh
npm install
# postinstall runs: patch -p1 < patches/emdash@1.8.0.patch
```

### Bun

```json
{
  "patchedDependencies": {
    "emdash@1.8.0": "patches/emdash@1.8.0.patch"
  }
}
```

Then `bun install`.

## Verification

After applying the patch, verify it worked:

```sh
grep "readRequestText(request.clone()" node_modules/emdash/dist/routes-*.mjs
grep "result.data.clone" node_modules/emdash/dist/http-route-dispatch-*.mjs
grep 'typeof row.data === "string" ? JSON.parse(row.data)' node_modules/emdash/dist/context-*.mjs
```

All three should return matches. If not, the patch was not applied.

## What Breaks Without the Patch?

- **Stripe webhooks fail** - Signature verification throws "Body already consumed" (or EmDash 1.x's `ctx.request.text()` guard)
- **Webhook responses return `{}`** - Stripe sees empty JSON instead of 200 OK
- **Cart session cookies don't stick** - `Set-Cookie` is dropped when Response objects are serialized
- **Some redirects don't work** - Response objects are serialized instead of returned
- **Cart shipping and admin shipping crash on Postgres** - `JSON.parse` on an already-parsed jsonb object throws `"[object Object]" is not valid JSON`

If you see any of these issues, the patch is not applied correctly.
