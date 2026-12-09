---
title: 'Linduistics (WIP)'
slug: 'linduistics'
date: 2026-10-12
description: 'A work-in-progress app for comparing vocabulary, pronunciation, and meaning across five Germanic languages.'
summary: 'A work-in-progress app for exploring how Swedish, Danish, Norwegian Bokmål, German, and English overlap in vocabulary, pronunciation, and meaning, with a searchable lexicon, text analysis, and an interactive language map.<br>The dataset is built offline in Python from Wiktionary links, pronunciation similarity scoring, and multilingual embeddings to keep different word senses apart.'
year: '2026 – Work in progress'
discipline: 'Python / Go / PostgreSQL / React / TypeScript'
external_url: 'https://github.com/marmenlind/linduistics'
logo: '/assets/img/logos/linduistics.webp'
context_label: 'Personal'
og_image: '/assets/img/og/linduistics.jpg'
og_image_alt: 'Linduistics Comparative Lexicon table comparing Swedish and Danish word pairs'
preview_gallery:
  - src: '/assets/img/linduistics/lexicon-table.webp'
    alt: 'Linduistics Comparative Lexicon table comparing Swedish and Danish word pairs'
    caption: 'Comparative Lexicon — Swedish and Danish word pairs'
  - src: '/assets/img/linduistics/word-detail-gift.webp'
    alt: 'German Gift vs English gift cognate false friend comparison'
    caption: 'Etymological lineage — German Gift vs. English gift'
  - src: '/assets/img/linduistics/text-inspector.webp'
    alt: 'Linduistics Sentence Analysis view'
    caption: 'Text Inspector — interlinear breakdown and lexical calques'
  - src: '/assets/img/linduistics/language-map.webp'
    alt: 'Linduistics Language Overview with 3D language map'
    caption: 'Language Overview — 3D language map and pair matrix'
  - src: '/assets/img/linduistics/pos-treemap.webp'
    alt: 'Part-of-speech treemap by taxonomy'
    caption: 'Part-of-speech treemap by taxonomy'
  - src: '/assets/img/linduistics/games-false-friends.webp'
    alt: 'Linduistics False Friends Quiz'
    caption: 'Games — False Friends Quiz with etymology'
featured: true
weight: 40
---

<p class="project-links flex flex-wrap gap-4"><a class="inline-flex items-center gap-2 no-underline" href="https://github.com/marmenlind/linduistics" target="_blank" rel="noopener noreferrer"><img class="project-github-icon size-8" src="/assets/img/github-invertocat.svg" alt=""/> <span class="underline decoration-1 underline-offset-3">GitHub repository</span><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a></p>

Linduistics is a side project I'm working on for exploring how five Germanic languages (Swedish, Danish, Norwegian Bokmål, German, and English) relate to each other in vocabulary, pronunciation, and meaning. It isn't publicly hosted yet, and brings together a searchable lexicon, text analysis, an interactive language map, and a few small language games.

![Linduistics Comparative Lexicon table comparing Swedish and Danish word pairs](/assets/img/linduistics/lexicon-table.webp)

## What it does

- **Lexicon and comparisons:** Look up words across the languages to see cognates, false friends, pronunciation similarity, etymology, and source links from Wiktionary.

![German Gift vs English gift cognate false friend comparison with Proto-Germanic lineage](/assets/img/linduistics/word-detail-gift.webp)

- **Text analysis:** Parse a sentence to inspect cross-lingual matches, lexical calques, and word substitutions across the other languages.

![Linduistics Sentence Analysis view showing interlinear breakdown and cross-lingual matches](/assets/img/linduistics/text-inspector.webp)

- **Language overview and map:** Compare pairwise similarity across all five languages in an interactive 2D/3D language map, pair matrix, and part-of-speech treemap.

![Linduistics Language Overview dashboard with 3D language map and phonetic similarity matrix](/assets/img/linduistics/language-map.webp)

![Part-of-speech treemap by taxonomy for Swedish and Danish word pairs](/assets/img/linduistics/pos-treemap.webp)

- **Games:** Five small word games built on the lexicon, including False Friends Quiz, Cognate Grid, Sort the Pairs, Find the Odd Word Out, and Build a Word Family.

![Linduistics False Friends Quiz showing an answered round with etymology](/assets/img/linduistics/games-false-friends.webp)

## How it's built

The dataset is built offline in Python from Wiktionary links, pronunciation similarity scoring, and multilingual embeddings to keep different word senses apart. The app itself runs on PostgreSQL, a Go API, a small Python NLP service, and a React/TypeScript frontend.
