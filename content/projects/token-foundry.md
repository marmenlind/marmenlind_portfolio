---
title: 'TokenFoundry'
slug: 'token-foundry'
date: 2026-10-20
description: 'Kotlin Multiplatform editor for DTCG design token files and Resolver documents across JVM Desktop and Kotlin/Wasm Web.'
summary: 'Kotlin Multiplatform spreadsheet editor for DTCG 2025.10 design token files and Resolver documents on JVM Desktop and Kotlin/Wasm Web, with local folder editing, Figma two-way sync, and GitHub pull request workflows.'
year: '2026'
discipline: 'Kotlin Multiplatform / Compose / Wasm / Cloudflare Workers / DTCG'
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

TokenFoundry is a Kotlin Multiplatform editor for DTCG design token files and Resolver documents, running natively on JVM Desktop (Windows, macOS, Linux) and Kotlin/Wasm Web from one shared codebase. You can open a local folder or connect a GitHub repository, edit tokens in a table view, and review the combined file diff before saving, exporting a ZIP or patch, or opening a pull request.

![TokenFoundry DTCG design token editor banner](/assets/img/token-foundry/TokenFoundry-cover.webp)

## What it does

- **Local files and folders:** Recognizes `.json`, `tokens.json`, `*.tokens.json`, `*.tokens`, and `*.resolver.json` files. Saves directly to disk through native filesystem access on Desktop and the File System Access API on Web (checking for external edits first), exports portable ZIP archives or unified `git apply` patches, and preserves offline recovery state.
- **DTCG 2025.10 support:** Covers Format, Color, and Resolver documents, including `$extends`, `$root` group values, JSON Pointer field references, all 13 token types, multi-context variants, diagnostics, undo/redo, and bulk edits.
- **Figma and GitHub sync:** Pairs a Figma file with an active workspace for three-way conflict review through a TypeScript Figma plugin, and uses a Cloudflare Worker connector (with Durable Objects) to open and update GitHub pull requests.

## Architecture

Built with Kotlin 2.5, Compose Multiplatform, and Material 3, both JVM Desktop and Kotlin/Wasm Web targets share one UI and a pure-Kotlin `commonMain` domain engine (`kmp/core/engine`) covering DTCG 2025.10 parsing, color math, graph validation, Resolver evaluation, unified diffs, and ZIP archives. Platform bridges (`kmp/core/platform`) handle native file watching and loopback OAuth on Desktop and the File System Access API and IndexedDB recovery on Web, while a TypeScript Cloudflare Worker (with Durable Objects) and Figma plugin handle shared workspace state, Figma relay sync, and GitHub App authentication.
