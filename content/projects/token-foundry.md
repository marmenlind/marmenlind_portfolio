---
title: 'TokenFoundry'
slug: 'token-foundry'
date: 2026-10-20
description: 'Browser-based editor for DTCG design token files and Resolver documents.'
summary: 'Browser-based spreadsheet editor for DTCG 2025.10 design token files and Resolver documents, with local folder editing, Figma two-way sync, and GitHub pull request workflows.'
year: '2026'
discipline: 'TypeScript / React / Vite / Cloudflare Workers / DTCG'
external_url: 'https://foundry.lindstruct.com/'
external_label: 'Open Foundry'
external_icon: 'open_in_new'
github_url: 'https://github.com/marmenlind/TokenFoundry'
logo: '/assets/img/logos/token-foundry.svg'
og_image: '/assets/img/og/token-foundry.jpg'
og_image_alt: 'TokenFoundry DTCG design token editor banner'
preview_image: '/assets/img/token-foundry/TokenFoundry-cover.webp'
preview_alt: 'TokenFoundry Figma community banner showing the DTCG token editor'
featured: false
weight: 31
---

<a class="inline-flex items-center gap-1" href="https://foundry.lindstruct.com/" target="_blank" rel="noopener noreferrer"><span class="underline decoration-1 underline-offset-3">Open Foundry</span><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a>

TokenFoundry is a browser-based editor for DTCG design token files and Resolver documents. You can open a local folder or connect a GitHub repository, edit tokens in a table view, and review the combined file diff before saving or opening a pull request.

![TokenFoundry DTCG design token editor banner](/assets/img/token-foundry/TokenFoundry-cover.webp)

## What it does

- **Local files and folders:** Recognizes `.json`, `tokens.json`, `*.tokens.json`, `*.tokens`, and `*.resolver.json` files. Saves directly to disk through the File System Access API (checking for external edits first), downloads a unified `git apply` patch, or exports single-file JSON.
- **DTCG 2025.10 support:** Covers Format, Color, and Resolver documents, including `$extends`, `$root` group values, JSON Pointer field references, all 13 token types, multi-context variants, diagnostics, undo/redo, and bulk edits.
- **Figma and GitHub sync:** Pairs a Figma file with an active workspace for three-way diff review, and uses a Cloudflare Worker connector (with Durable Objects) to open and update GitHub pull requests directly from the browser.

## Architecture

The UI is a React + Vite app built on `@token-catalog/forge-react` components from [TokenCatalog](/projects/token-catalog/). A standalone `lib/` layer handles token parsing, reference resolution, and reviewed diffs, while the Cloudflare Worker handles shared workspace state, Figma relay sync, and GitHub App authentication.
