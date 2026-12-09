---
title: 'TokenCatalog'
slug: 'token-catalog'
date: 2026-11-24
description: 'Design token catalog, component playground, and motion tools for developers and coding agents.'
summary: 'Collects and verifies Material Design 3 design tokens, serves them as HTML, Markdown, JSON, and MCP tools, and hosts interactive component playgrounds and client-side motion/token apps.'
year: '2026'
discipline: 'Go / Chromium / SQLite / templ / HTMX'
external_url: 'https://tokencatalog.dev/md3/'
preview_image: '/assets/img/token-catalog/usage.svg'
preview_alt: 'TokenCatalog monthly usage: visits, page views, estimated tokens shared, daily requests, popular resources, and MCP tool calls'
preview_rounded: true
external_label: 'Visit TokenCatalog'
external_icon: 'open_in_new'
github_url: 'https://github.com/marmenlind/TokenCatalog'
logo: '/assets/img/logos/token-catalog.svg'
context_label: 'Token tooling: Started as a personal project, later used at Sevan'
og_image: '/assets/img/og/token-catalog.jpg'
og_image_alt: 'TokenCatalog landing page with Material Design 3 components and styles'
featured: true
weight: 30
companion_label: 'Companion tools'
companion_projects:
  - 'token-foundry'
  - 'material-motion-lab'
---

<a class="inline-flex items-center gap-1" href="https://tokencatalog.dev/md3/" target="_blank" rel="noopener noreferrer"><span class="underline decoration-1 underline-offset-3">Visit TokenCatalog</span><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a>

TokenCatalog collects design tokens so you can browse, compare, and download them. [Material Design 3](https://tokencatalog.dev/md3/) is the first supported collection.

Tokens, references, and context-specific values are available as server-rendered HTML, Markdown, JSON, and read-only MCP tools with no account or JavaScript required. Source links connect every token back to its original design guidance.

<div class="project-embed my-6" aria-label="TokenCatalog live preview">
  <iframe src="https://tokencatalog.dev/md3/" title="TokenCatalog live preview" loading="lazy"></iframe>
</div>

## Browse and download

Find tokens by component or style, follow their reference chains, and filter values by platform, theme, contrast, or size. Download the filtered rows, a complete table, a component, or the full collection as DTCG JSON, CSS variables, or source JSON. You can also download a standalone component implementation with CSS, example HTML, and required JavaScript.

The change log compares retained captures and records when values were added, removed, or changed across contexts. Incomplete captures are marked as partial.

See [usage](https://github.com/marmenlind/TokenCatalog/blob/main/docs/usage.md) and [API and agent access](https://github.com/marmenlind/TokenCatalog/blob/main/docs/reference/agents.md).

## Component playground and companion tools

Component pages include interactive playgrounds for variants, sizes, and states, built from CSS generated out of the captured tokens with authored HTML and browser behavior.

The [tools page](https://tokencatalog.dev/md3/tools) also hosts three client-side browser apps built with the same Forge components:

- [Foundry](https://foundry.tokencatalog.dev) ([source](https://github.com/marmenlind/TokenFoundry)): spreadsheet-like editor for managing DTCG token files and directories.
- [Material Motion Lab](https://tokencatalog.dev/tools/motion-lab/) ([source](https://github.com/marmenlind/material-motion-lab)): tracks UI movement in local video recordings and compares curves against Material Design 3 motion tokens. Videos and `.motion` projects stay on your device.
- [Carousel playground](https://tokencatalog.dev/tools/carousel-playground/) ([source](https://github.com/marmenlind/carousel-motion-lab)): tests and records carousel settling behavior across implementations.

## Use with your agent

[Give this to your agent](https://tokencatalog.dev/md3/for-agents) has a copyable prompt, skill install command, and MCP URL.

Prompt:

> Use TokenCatalog at https://tokencatalog.dev/md3 to find the Material Design 3 tokens for this task. Read its agent guide, fetch the relevant component or style, and preserve the token references and selected context.

Installable skill:

```sh
npx skills add marmenlind/TokenCatalog --skill token-catalog
```

Streamable HTTP MCP server (no account or API key):

- URL: `https://tokencatalog.dev/md3/mcp`
- Start with `list_subjects`, then call `get_tokens` with the returned kind and slug.

## Usage

![TokenCatalog usage over the last thirty days: server requests, downloads, Markdown requests, successful MCP tool calls, and popular subjects](/assets/img/token-catalog/usage.svg)

Updated weekly from retained server request totals (prefetches counted separately).

## Performance and access

Pages render on the server with token data already in the HTML, and small assets plus deferred scripts keep initial browser work minimal. On mobile PageSpeed Insights (October 11, 2026), the site scored 100 across Performance, Accessibility, Best Practices, and SEO, passing 4/4 agentic browsing checks (1.2 s LCP, 0 ms TBT, 0 CLS).

<a class="inline-flex items-end gap-1" href="https://pagespeed.web.dev/analysis/https-tokencatalog-dev/91lzhrkat6?hl=en&amp;form_factor=mobile" target="_blank" rel="noopener noreferrer"><img src="/assets/img/token-catalog/PageSpeedInsights.png" alt="October 11, 2026 mobile PageSpeed Insights report showing four scores of 100 and 4/4 agentic browsing checks" width="420" /><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a>
<img src="/assets/img/token-catalog/isitagentready.png" alt="Is It Agent Ready report for Token Catalog showing 80/100 overall and 100 for discoverability, content and bot access control" width="420" />

## Repository layout

One Go module and CLI (`cmd/tokens/`) covers three parts:

| Part | Responsibility | Source |
| --- | --- | --- |
| Source | Captures upstream data, verifies snapshots, compares changes, builds publications, and exports DTCG | [`source/`](https://github.com/marmenlind/TokenCatalog/tree/main/source/) |
| Catalog | Serves token tables, filters, downloads, history, API/MCP interfaces, and usage reports | [`catalog/`](https://github.com/marmenlind/TokenCatalog/tree/main/catalog/) |
| Forge | Generates CSS and component token bindings, implements browser behavior, and runs conformance checks | [`forge/`](https://github.com/marmenlind/TokenCatalog/tree/main/forge/) |

[`skills/`](https://github.com/marmenlind/TokenCatalog/tree/main/skills/) holds the installable agent skill and hosted API guide, and [`deploy/`](https://github.com/marmenlind/TokenCatalog/tree/main/deploy/) holds Docker, systemd, and update scripts. See [architecture](https://github.com/marmenlind/TokenCatalog/blob/main/docs/architecture.md) for the data pipeline and component authoring map.

## Run locally

Requires Go 1.26+.

```sh
go build -o ./bin/tokens ./cmd/tokens
./bin/tokens serve --published published --listen 127.0.0.1:8081
```

For a fresh checkout (requires Chrome or Chromium), build a Material Design 3 publication first:

```sh
./bin/tokens crawl
./bin/tokens snapshot create
./bin/tokens snapshot verify
./bin/tokens publish
```

## License and attribution

Original code, schemas, and documentation use the [Apache License 2.0](https://github.com/marmenlind/TokenCatalog/blob/main/LICENSE). Material Design 3 data comes from Google and retains its upstream terms. TokenCatalog is an independent project.
