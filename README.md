# Olle Marmenlind Portfolio

Personal portfolio and technical writing website: [marmenlind.com](https://marmenlind.com/)

## Development

Requires Hugo (`0.162.0` in CI) and `pnpm`.

```bash
# Install dependencies
pnpm install

# Run Tailwind CSS build and Hugo dev server (includes drafts)
pnpm run dev

# Serve a minified local preview without live reload (includes drafts; run pnpm run css first if styles changed)
pnpm run preview

# Build the production site into public/
pnpm run build

# Lint Tailwind classes in layouts/ and content/ against assets/css/main.css
pnpm run lint:css

# Verify hashed /assets/ URLs and font loading rules (same check as CI)
python scripts/check_asset_versions.py

# Re-run Noto Sans / Noto Sans Mono font subsetting
pnpm run subset:fonts:noto
```

## Documentation

- [Writing Guidelines](docs/WRITING.md)
- [Typography & Font Optimization](docs/FONTS.md)
