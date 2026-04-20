# Moon Co Starter — Web

Astro static site that consumes a headless Payload CMS. Pairs with [`moonco-site-starter`](https://github.com/mnease/moonco-site-starter) (the CMS).

## Stack

- **Astro 6** (static output, Vercel adapter)
- **Tailwind v4** (via `@tailwindcss/vite`)
- **Payload REST** (read-only client in `src/lib/payload.ts`)
- **Cormorant Garamond + DM Sans** (self-hosted via `@fontsource-variable`)

## Architecture

The Astro site is a pure consumer. Pages fetch from the Payload REST API at build time and render static HTML. No Payload runtime in the Astro process.

- `src/pages/[...slug].astro` — catch-all that renders any CMS `pages` doc via the block system
- `src/pages/insights/` — blog listing + detail
- `src/components/RenderBlocks.astro` — maps `blockType` → component in `src/blocks/`
- `src/layouts/Site.astro` — SEO chrome (OG, Twitter, JSON-LD, canonical, sitemap link)
- `src/lib/payload.ts` — REST client (`findGlobal`, `findBySlug`, `findMany`, `mediaUrl`)

## Quick start

```bash
pnpm install
cp .env.example .env
# fill in PAYLOAD_URL + BLOB_PUBLIC_HOST (see your CMS project's Vercel Storage tab)
pnpm dev
```

Site runs at `http://localhost:4321`.

## Customizing

1. **Brand + copy.** Populate the `site`, `header`, and `footer` globals in your Payload CMS. `SiteHeader` and `SiteFooter` pull nav links, logo, and CTAs from those globals.
2. **Pages.** Create `pages` docs in the CMS; they render automatically via `[...slug].astro`. The home page uses slug `home`.
3. **Colors + type.** Tokens live in `src/styles/global.css` (`:root` + `@theme inline`). Ships with a navy + gold palette; swap the oklch values to rebrand.
4. **Blocks.** `src/blocks/*.astro` render individual Payload blocks. Add a new one by creating the config on the CMS side and adding a matching `.astro` + entry in `RenderBlocks.astro`.

## Deploy

Push to GitHub, import in Vercel. Required env vars:

- `PAYLOAD_URL` — deployed CMS URL
- `BLOB_PUBLIC_HOST` — your CMS's Vercel Blob public hostname
- `SITE_URL` — the web project's production URL

Static output with Vercel's image service. To rebuild when CMS content changes, configure a Vercel Deploy Hook and call it from a Payload `afterChange` collection hook.
