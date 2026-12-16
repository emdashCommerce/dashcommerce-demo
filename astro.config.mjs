import cloudflare from "@astrojs/cloudflare";
import node from "@astrojs/node";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { dashcommerce } from "@dashcommerce/core";
import { mailer } from "@dashcommerce/mailer/plugin";
import { newsletter } from "@dashcommerce/newsletter/plugin";
import { d1, r2, sandbox } from "@emdash-cms/cloudflare";
import { defineConfig, envField, passthroughImageService } from "astro/config";
import emdash, { local, s3 } from "emdash/astro";
import { postgres, sqlite } from "emdash/db";

// Three deploy targets share this config:
//   - Local dev (default): SQLite file + local uploads
//   - Node prod (Railway): Postgres via DATABASE_URL + S3/R2 via S3_* env vars
//   - Cloudflare Workers: D1 binding + R2 binding, selected by DEPLOY_TARGET=cloudflare
const target = process.env.DEPLOY_TARGET === "cloudflare" ? "cloudflare" : "node";

// Storefront edition. "native" (default) registers @dashcommerce/core.
// "sandboxed" leaves core out so DashCommerce Lite can be installed from the
// EmDash plugin registry instead (plugin id "dashcommerce-lite"; core is
// "dashcommerce"; install one or the other, not both), and the pages switch
// to the storefront kit in src/lib/dashcommerce.js. See README.md,
// "Sandboxed edition".
const edition =
	process.env.DASHCOMMERCE_EDITION === "sandboxed" ? "sandboxed" : "native";

// Postgres TLS. On by default (verified TLS, right for Neon and other hosted
// Postgres). Set DATABASE_SSL=disable for a database reached over a private
// network, such as Railway's own Postgres at *.railway.internal, whose
// certificate is self-signed.
function databaseSsl() {
	return process.env.DATABASE_SSL !== "disable";
}

const adapter =
	target === "cloudflare" ? cloudflare() : node({ mode: "standalone" });

/**
 * EmDash 1.5–1.8 re-exports names Vite's Node SSR bundle turns into
 * `const index = { NAME }` without importing the binding, so every
 * route throws ReferenceError. Inject the real import into SSR chunks
 * that use the name without defining it.
 * Keep this plugin on the server graph only: renderChunk runs after bundling,
 * so a bare specifier in the admin client bundle never resolves in the browser.
 * Do not externalize the whole `emdash` package: `emdash/ui` is
 * TypeScript/Astro source that still has to compile.
 */
const EMDASH_SSR_REEXPORTS = [
	{
		from: "@emdash-cms/plugin-types",
		names: [
			"CAPABILITY_RENAMES",
			"isDeprecatedCapability",
			"normalizeCapabilities",
			"normalizeCapability",
		],
	},
	{ from: "ulidx", names: ["ulid"] },
];

function importedOrDefined(code, name) {
	return (
		new RegExp(`import\\s*\\{[^}]*\\b${name}\\b`).test(code) ||
		new RegExp(`(?:const|let|var|function)\\s+${name}\\b`).test(code)
	);
}

function fixEmdashSsrReexports() {
	// Default to injecting: the SSR re-export crash is worse than a no-op.
	// Skip only when Vite tells us this is the browser client build.
	let ssrBuild = true;
	return {
		name: "fix-emdash-ssr-reexports",
		apply: "build",
		enforce: "post",
		config(_config, env) {
			if (typeof env.isSsrBuild === "boolean") {
				ssrBuild = env.isSsrBuild;
			}
		},
		renderChunk(code, chunk) {
			if (!ssrBuild) return null;
			if (chunk?.fileName?.includes("_astro/")) return null;
			const lines = [];
			for (const { from, names } of EMDASH_SSR_REEXPORTS) {
				const missing = names.filter(
					(name) => code.includes(name) && !importedOrDefined(code, name),
				);
				if (missing.length > 0) {
					lines.push(`import { ${missing.join(", ")} } from "${from}";`);
				}
			}
			if (lines.length === 0) return null;
			return {
				code: `${lines.join("\n")}\n${code}`,
				map: null,
			};
		},
	};
}

const database =
	target === "cloudflare"
		? d1({ binding: "DB" })
		: process.env.DATABASE_URL
			? postgres({
					connectionString: process.env.DATABASE_URL,
					ssl: databaseSsl(),
				})
			: sqlite({ url: process.env.SQLITE_URL ?? "file:./data.db" });

const storage =
	target === "cloudflare"
		? r2({ binding: "MEDIA", publicUrl: process.env.R2_PUBLIC_URL })
		: process.env.S3_BUCKET
			? s3()
			: local({
					directory: "./uploads",
					baseUrl: "/_emdash/api/media/file",
				});

export default defineConfig({
	// Override this with the real production site origin before shipping
	// so absolute sitemap URLs are correct.
	site: process.env.SITE_URL ?? "http://localhost:4321",
	output: "server",
	adapter,
	image: {
		layout: "constrained",
		responsiveStyles: true,
		// sharp (Astro's default) is Node-only; Workers uses the passthrough service.
		...(target === "cloudflare" ? { service: passthroughImageService() } : {}),
	},
	env: {
		schema: {
			DASHCOMMERCE_EDITION: envField.enum({
				context: "server",
				access: "public",
				values: ["native", "sandboxed"],
				default: "native",
			}),
			// "marketplace" turns on the multi-vendor pages (/sell,
			// /vendor/dashboard) and the "Sell with us" links. The
			// marketplace.dashcommerce.dev service sets it; the demo doesn't.
			STORE_MODE: envField.enum({
				context: "server",
				access: "public",
				values: ["store", "marketplace"],
				default: "store",
			}),
			// Where vendor applications go (a mailto: on /sell). Optional:
			// without it /sell says applications are by invitation.
			MARKETPLACE_CONTACT_EMAIL: envField.string({
				context: "server",
				access: "public",
				optional: true,
			}),
		},
	},
	integrations: [
		react(),
		sitemap({
			// Admin + post-checkout pages shouldn't be crawled.
			filter: (page) =>
				!page.includes("/_emdash/") &&
				!page.includes("/thank-you/") &&
				!page.includes("/account") &&
				!page.includes("/subscriptions/") &&
				!page.includes("/vendor/"),
		}),
		emdash({
			database,
			storage,
			plugins: [
				...(edition === "native" ? [dashcommerce()] : []),
				mailer(),
				newsletter(),
			],
			// Registry installs need a sandbox runner. On Cloudflare this is
			// the Worker Loader runner, which needs the LOADER binding in
			// wrangler.jsonc (paid plan); without it sandbox() returns
			// undefined and registry installs stay off.
			...(edition === "sandboxed" && target === "cloudflare"
				? { sandboxRunner: sandbox() }
				: {}),
		}),
	],
	devToolbar: { enabled: false },
	vite: {
		plugins: [...(target === "node" ? [fixEmdashSsrReexports()] : [])],
		// Pre-bundle the Stripe packages checkout imports lazily. Without this,
		// Vite finds them on the first /checkout visit, re-optimises and reloads,
		// and the open admin tab mixes old and new React chunks ("Invalid hook call").
		optimizeDeps: {
			include: ["@stripe/react-stripe-js", "@stripe/stripe-js"],
		},
		ssr: {
			// Keep these external for Node SSR so the post plugin can inject
			// resolvable named imports. Do not put them on
			// build.rollupOptions.external: that list also applies to the
			// browser client build, and a bare specifier there leaves
			// /_emdash/admin/login stuck on "Loading EmDash...".
			...(target === "node"
				? { external: ["@emdash-cms/plugin-types", "ulidx"] }
				: {}),
		},
		build: {
			rollupOptions: {
				// Externalize Cloudflare Workers runtime modules when building for Node.
				// EmDash 0.37.0+ imports these conditionally, but Vite tries to bundle them
				// during the build step, causing resolution errors. These are only available
				// in the Cloudflare Workers runtime and should be treated as external.
				external:
					target === "node"
						? ["cloudflare:sockets", "cloudflare:email", /^cloudflare:/]
						: [],
			},
		},
	},
});
