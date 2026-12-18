# Typography & Font Optimization Guide

All active fonts are self-hosted as `.woff2` files under `static/assets/fonts/` and declared in `assets/css/main.css` with `font-display: block`. External font requests (`fonts.googleapis.com` and `fonts.gstatic.com`) and `font-display: swap` are rejected by `scripts/check_asset_versions.py`.

## Active Font Families

| CSS Token / Selector | Family (Fallback) | Directory | Role |
| :--- | :--- | :--- | :--- |
| `--font-display`, `--font-body`, `--font-heading` (aliased by `--font-sans`, `--font-serif`, `--font-deck`) | **Noto Sans** (`Arial, sans-serif`) | `static/assets/fonts/noto-sans-subset/` | Body copy, headings, metadata, and UI |
| `--font-mono` | **Noto Sans Mono** (`ui-monospace, monospace`) | `static/assets/fonts/noto-sans-subset/` | Code, tables, pill labels, and `.type-mono` |
| `.personal-name` | **Tiempos Headline** (`Georgia, serif`) | `static/assets/fonts/tiempos-subset/` | Author name in the header and homepage `<h1>` |
| `.material-symbols-outlined` | **Material Symbols Outlined** | `static/assets/fonts/material-symbols/` | UI icons via ligatures (`font-feature-settings: "liga"`) |

## Active Font Files

The 8 files below are declared with `@font-face` in `assets/css/main.css` (paths relative to `static/assets/fonts/`):

| File | Weight / Style | Source Size | Served Size | Savings |
| :--- | :--- | :--- | :--- | :--- |
| `noto-sans-subset/NotoSans-Regular.woff2` | 400 normal | 614.3 KiB | 32.9 KiB | -94.7% |
| `noto-sans-subset/NotoSans-Italic.woff2` | 400 italic | 627.3 KiB | 33.7 KiB | -94.6% |
| `noto-sans-subset/NotoSans-Medium.woff2` | 500 normal | 616.3 KiB | 33.8 KiB | -94.5% |
| `noto-sans-subset/NotoSans-SemiBold.woff2` | 600 normal | 616.6 KiB | 33.8 KiB | -94.5% |
| `noto-sans-subset/NotoSans-Bold.woff2` | 700 normal | 616.2 KiB | 33.5 KiB | -94.6% |
| `noto-sans-subset/NotoSansMono-Regular.woff2` | 400 normal | 396.4 KiB | 27.5 KiB | -93.1% |
| `tiempos-subset/TiemposHeadline-Regular.woff2` | 400 normal | 16.3 KiB | 5.9 KiB | -63.6% |
| `material-symbols/material-symbols-outlined.woff2` | 400 normal | — | 1.8 KiB | — |
| **Total active (8 files)** | | | **202.9 KiB** | |

- **Noto Sans subtotal:** 3,487.0 KiB → 195.2 KiB (-94.4%).
- **No synthetic weights or italics:** `.type-body` sets `font-synthesis: none`. `pnpm run lint:css` (`scripts/lint-tailwind.mjs`) fails if `layouts/` or `content/` requests a weight/style not listed above, or uses a redundant non-mono family utility (`font-sans`, `font-serif`, `font-display`, `font-body`, `font-heading`, `font-deck`).
- **Tiempos Headline coverage:** Converted from the trial font `font-sources/tiempos-font-family/TestTiemposHeadline-Regular-BF66457a508e31a.otf` (personal use only). It holds 67 glyphs (66 codepoints: ASCII letters, digits, space, `,`, `-`, and `.`) and no Swedish diacritics.
- **Material Symbols coverage:** Licensed under Apache 2.0 (`static/assets/fonts/material-symbols/LICENSE`). It includes five icon ligatures: `arrow_back`, `arrow_forward`, `chevron_right`, `open_in_new`, and `play_arrow`.

## Updating Font Subsets

### Noto Sans and Noto Sans Mono

Install the Python prerequisites once:

```bash
pip install fonttools brotli
```

Run the subsetting script:

```bash
pnpm run subset:fonts:noto
```

Or run Python directly:

```bash
python scripts/subset_noto_fonts.py
```

The script reads static `.ttf` files from `font-sources/Noto_Sans/static/` (and `font-sources/static/NotoSansMono-Regular.ttf`), preserves OpenType layout features (`layout_features = ["*"]`), disables hinting, enables `desubroutinize`, and writes `.woff2` files to `static/assets/fonts/noto-sans-subset/`.

To add or remove Unicode blocks, edit `UNICODES` in `scripts/subset_noto_fonts.py`:

```python
UNICODES = (
    "U+0020-007E,"     # Basic Latin
    "U+00A0-00FF,"     # Latin-1 punctuation and symbols (includes å, ä, ö, Å, Ä, Ö)
    "U+0100-017F,"     # Latin Extended-A
    "U+2000-206F,"     # General punctuation
    "U+2070-209F,"     # Superscripts and subscripts
    "U+20A0-20CF,"     # Currency symbols
    "U+2100-214F,"     # Letterlike symbols
    "U+2190-21FF"      # Arrows
)
```

### Tiempos Headline and Material Symbols

Neither font has a subsetting script in `scripts/`. To add another Material Symbols icon, replace `static/assets/fonts/material-symbols/material-symbols-outlined.woff2` with a subset containing the five existing icon names plus the new one (originally downloaded from Google Fonts' `icon_names` subset).

## Preloading and Versioning

- All 8 active `.woff2` files are preloaded in `<head>` in `layouts/_default/baseof.html` with `crossorigin`.
- `assets/css/main.css` compiles to `assets/generated.css`, which `layouts/partials/css.html` minifies and inlines into `<style>`.
- `layouts/partials/asset-url.html` (for preload tags) and `layouts/partials/version-assets.html` (for inline CSS `url(...)` rules) rewrite `/assets/fonts/...` paths to SHA-256-fingerprinted copies under `/assets/versioned/...`. Font updates get new URLs for cache busting on GitHub Pages, while unversioned copies stay at `/assets/fonts/...`.
- CI runs `python3 scripts/check_asset_versions.py` to confirm every `/assets/` URL is versioned, hashes match file contents, rebuilds keep identical URLs, and output HTML omits `font-display:swap` and Google Fonts URLs.

## Unused and Archived Fonts

- **Roslindale (legacy):** `static/assets/fonts/Roslindale*.woff2` (7 files, 248.1 KiB) and the un-subsetted originals in `assets/fonts_original/` (8 files) are no longer referenced by CSS or layouts. Because files in `static/` are copied into `public/` during builds, the 7 `.woff2` files are still emitted even though nothing loads them. The legacy subsetter remains at `scripts/subset_fonts.py` (`pnpm run subset:fonts`).
- **Extra Tiempos weights:** `static/assets/fonts/tiempos-subset/` also holds 5 unreferenced `.woff2` files (`TiemposFine-Regular`, `TiemposHeadline-Italic`, `TiemposText-Bold`, `TiemposText-Italic`, `TiemposText-Regular`).
- **Source archives:** `font-sources/` stores the full Noto Sans / Noto Sans Mono sources (`OFL.txt`), Tiempos test fonts (`tiempos-font-family/`, personal use only), and archived `addepar/` and `datocms/` directories. Hugo does not publish `font-sources/` or `assets/fonts_original/`.
