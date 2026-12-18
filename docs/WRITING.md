# Publishing with Hugo

This is the internal authoring reference for adding portfolio articles. `README.md` remains the public GitHub landing page.

## Create a post

Install Hugo once (`winget install Hugo.Hugo` on Windows; CI builds with `0.162.0`), restart the terminal so `hugo` is on `PATH`, then install dependencies:

```powershell
pnpm install
```

Start the site with:

```powershell
pnpm dev
```

`pnpm dev` builds Tailwind CSS, watches for style changes, and serves Hugo with drafts enabled at `http://localhost:1313`.

Create a post from `archetypes/writing.md`:

```powershell
hugo new content content/writing/my-post-title.md
```

Edit the generated file and set `draft: false` when it is ready to publish.

## Front matter

```yaml
---
title: "A clear, specific title"
date: 2026-08-03
description: "One sentence used in metadata and at the top of the article."
summary: "A shorter sentence used in article lists."
tags: ["Systems", "Product"]
banner: "/assets/img/writing/my-post/banner.webp"
banner_alt: "Description of the cover image."
og_image: "/assets/img/og/my-post.jpg"
og_image_alt: "Description of the social preview image."
draft: false
---
```

The archetype inserts `title`, `date`, `description`, `tags`, and `draft`. Supported fields for writing posts:

- **`title` and `date`:** Required. Articles sort newest first (`YYYY-MM-DD` on the article page, `YYYY-MM` in lists). The homepage shows the 4 most recent posts.
- **`description`:** Used for `<meta name="description">`, Open Graph description, the intro line below the article title, and the list fallback when `summary` is omitted.
- **`summary`:** Optional shorter text for `/writing/` and the homepage list, rendered with `safeHTML`.
- **`tags`:** Optional. Included in the archetype and existing posts, not currently rendered by templates.
- **`banner` and `banner_alt`:** Optional 16:9 image displayed below the article header and on `/writing/` and homepage cards.
- **`og_image` and `og_image_alt`:** Optional social preview image and alt text. `layouts/_default/baseof.html` declares `1200×630` `image/jpeg` and defaults to `/assets/img/og-preview.jpg`.
- **`external_url`:** Optional URL that replaces the internal link on `/writing/` and homepage cards.
- **`draft` and `aliases`:** Standard Hugo fields. Drafts appear in `pnpm dev` and `pnpm preview`, and are excluded from `pnpm build`.

## Markdown, images, and links

Put article images in `static/assets/img/writing/my-post/` and reference them at `/assets/img/writing/my-post/`:

```markdown
Opening paragraph.

## Section heading

Body copy with [a link](https://example.com) and an image:

![Useful alternative text](/assets/img/writing/my-post/image.webp)

![Full-width diagram](/assets/img/writing/my-post/diagram.webp "wide")
```

- **Images:** `layouts/_default/_markup/render-image.html` adds `loading="lazy" decoding="async"`. Passing `"wide"` as the title adds `editorial-wide` so the image breaks out past the `68ch` prose column on `md` viewports and up (without emitting a `title` attribute).
- **External links:** `layouts/_default/_markup/render-link.html` adds `target="_blank" rel="noopener noreferrer"` and the `open_in_new` icon to `http://` and `https://` links.
- **Tables:** `layouts/_default/_markup/render-table.html` wraps Markdown tables in `.table-wrap` for horizontal scrolling and wider alignment on `md` viewports and up.
- **Raw HTML:** Enabled inside Markdown (`markup.goldmark.renderer.unsafe = true`), and standalone `.html` files are also allowed under `content/writing/`.

## Build and checks

```powershell
pnpm build                              # Build CSS and production site into public/
pnpm preview                            # Minified local preview without live reload (includes drafts; run pnpm css first if styles changed)
pnpm lint:css                           # Check Tailwind classes against assets/css/main.css (add --strict to fail on warnings)
python scripts/check_asset_versions.py  # Verify hashed /assets/ URLs and font rules
```

Pushing to `main` (or running the workflow manually) triggers `.github/workflows/hugo.yaml`, which installs Hugo `0.162.0`, runs `pnpm install --frozen-lockfile`, `pnpm build`, and `python3 scripts/check_asset_versions.py`, and deploys `public/` to GitHub Pages.

## Styling and assets

Tailwind CSS v4 (with `@tailwindcss/typography`) compiles from `assets/css/main.css`, scanning `layouts/` and `content/` via `@source`. The compiled, gitignored `assets/generated.css` is minified and inlined into `<head>` by `layouts/partials/css.html`.

Use the semantic `.type-*` classes (`.type-page`, `.type-intro`, `.type-title`, `.type-subsection`, `.type-section`, `.type-body`, `.type-meta`, `.type-mono`) and the monochrome palette (`ink`, `black`, `white`, `neutral-*`). `pnpm lint:css` flags raw `text-*` sizes, raw `leading-*`, arbitrary type or color values, off-palette hues, redundant non-mono `font-*` utilities, and unloaded font weights or styles. Add `<!-- tw-lint-ignore -->` on the same line or the line above to opt out of a specific element.

Files under `static/` are copied unchanged to their original paths and also mounted at `assets/public-assets` in `hugo.toml`. Every `/assets/...` `src`, `href`, and inline CSS `url(...)` is rewritten to a SHA-256-fingerprinted copy under `/assets/versioned/...` by `layouts/partials/asset-url.html` and `layouts/partials/version-assets.html`. Referencing a missing `/assets/...` file fails the Hugo build.
