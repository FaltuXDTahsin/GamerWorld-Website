# GamerWorld — Public Website

The public-facing gaming blog, hosted on **GitHub Pages**. Content is loaded at
runtime from the `GamerWorld-Content` repository's GitHub Pages URL.

## Zero-configuration URLs

`js/config.js` **auto-detects** both URLs when the site is served from
`https://<user>.github.io/GamerWorld/`:

- `SITE_URL` → `https://<user>.github.io/GamerWorld`
- `CONTENT_BASE` → `https://<user>.github.io/GamerWorld-Content`

There is nothing to edit for a standard deployment. Manual overrides exist in
`js/config.js` for custom domains, plus `localStorage` keys
(`gw_content_base`, `gw_site_url`) for local testing.

## Setup

1. Create a public repository named exactly `GamerWorld` and upload this
   ZIP's extracted files to the repository root.
2. Enable GitHub Pages — pick **one** of the two methods:
   - **Method A (workflow, recommended):** Settings → Pages → Build and
     deployment → Source: **GitHub Actions**. The included
     `.github/workflows/deploy-pages.yml` then deploys automatically on every
     push to `main` (and can be run manually from the Actions tab).
   - **Method B (branch):** Settings → Pages → Source:
     `Deploy from a branch` → `main` / `/ (root)`. If you use this method you
     may delete `.github/workflows/deploy-pages.yml`.
3. Make sure `GamerWorld-Content` (with GitHub Pages enabled) is deployed
   first — the site fetches its JSON.

## Pages

- `index.html` — homepage (hero, featured, latest, categories, tags)
- `post.html?id=<slug>` — article page with per-post SEO metadata and JSON-LD
- `category.html?cat=<slug>` — category listing
- `search.html?q=<query>` — client-side search over `search-index.json`
- `404.html` — GitHub Pages custom 404
- `robots.txt`, `sitemap.xml` link — SEO basics

## How updates flow

1. You publish a post via the admin dashboard (or the Actions tab).
2. A workflow in `GamerWorld-Content` writes the post and regenerates
   `index.json`, `search-index.json` and `sitemap.xml`.
3. GitHub Pages redeploys the content repo (up to ~10 minutes of CDN cache).
4. This site fetches the new JSON on the next visit — no rebuild needed here.

## Notes

- Draft posts are never included in `index.json` / `search-index.json`, so
  they cannot leak to visitors.
- All rendered content is escaped; article HTML passes through an allow-list
  sanitizer (`GW.sanitizeHTML` in `js/content.js`).
- The design system (White + Light Grey + Electric Blue + Purple, Space
  Grotesk + Inter) lives in `css/style.css` and is preserved from the
  original GamerWorld build, including the “Welcome to GamerWorld” hero.
