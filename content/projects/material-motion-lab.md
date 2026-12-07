---
title: 'Material Motion Lab'
slug: 'material-motion-lab'
date: 2026-10-18
description: 'Browser-based UI motion analysis tool using FFmpeg WebAssembly and OpenCV.js.'
summary: 'Measures UI animation displacement from local video recordings in the browser using FFmpeg WebAssembly, OpenCV.js, and Web Workers, comparing curves against Material Design 3 springs and easings.'
year: '2026'
discipline: 'TypeScript / FFmpeg WASM / OpenCV.js / Web Workers / Go'
external_url: 'https://tokencatalog.dev/tools/motion-lab/'
external_label: 'Open Motion Lab'
external_icon: 'open_in_new'
github_url: 'https://github.com/marmenlind/material-motion-lab'
logo: '/assets/img/logos/material-motion-lab.svg'
og_image: '/assets/img/og/motion-lab.jpg'
og_image_alt: 'Material Motion Lab workspace tracking UI animation displacement'
preview_image: '/assets/img/motion-lab/workspace.gif'
preview_alt: 'Material Motion Lab workspace tracking carousel width displacement against a Material Design 3 reference curve'
featured: false
weight: 32
---

<a class="inline-flex items-center gap-1" href="https://tokencatalog.dev/tools/motion-lab/" target="_blank" rel="noopener noreferrer"><span class="underline decoration-1 underline-offset-3">Open Motion Lab</span><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a>

Material Motion Lab measures UI movement from screen or camera recordings directly in the browser. All video decoding, subpixel tracking, and export run locally in Web Workers (FFmpeg WebAssembly and OpenCV.js), and projects autosave in IndexedDB so videos never leave your device.

![Material Motion Lab workspace tracking carousel width displacement against a Material Design 3 reference curve](/assets/img/motion-lab/workspace.gif)

## What it does

- **Subpixel tracking:** Tracks a 2D image patch, 1D horizontal/vertical edge, or opposing edges (width/height) with manual frame corrections and tracking-loss markers.
- **Synced comparison:** Aligns two recordings (A and B) using source timestamps, including variable frame rates, with loop ranges and ⅛×–4× playback speed.
- **Curve fitting:** Plots displacement in pixels or normalized progress against Material Design 3 easing curves, standard and expressive springs, or custom JSON references with duration fitting and RMS/max error.
- **Portable projects and exports:** Saves self-contained `.motion` ZIP project files and exports annotated MP4/H.264 video, chart SVG, CSV, or JSON.

## Static web app and optional Go CLI

The static web build compiles a templ shell (`CGO_ENABLED=0`) plus TypeScript worker controllers sharing Forge components from [TokenCatalog](/projects/token-catalog/). An optional native Go + OpenCV (GoCV) CLI runs the same tracking, curve-fitting, and export pipeline headlessly on local workspaces.
