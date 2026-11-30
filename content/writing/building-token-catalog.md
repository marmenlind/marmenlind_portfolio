---
title: 'Why I Built TokenCatalog, TokenFoundry, and Material Motion Lab'
date: 2026-11-30
draft: true
description: 'Draft notes on the real-world ops friction and Material Design 3 gaps that led to building TokenCatalog, TokenFoundry, and Material Motion Lab.'
summary: 'The practical engineering problems behind TokenCatalog, TokenFoundry, and Material Motion Lab.'
tags: ['TokenCatalog', 'Design Systems', 'Engineering']
---

<!-- Saved raw voice notes for the upcoming write-up -->

If you've glanced at my recent projects, you might have thought: *"Wait, I thought this guy was into systems and backend engineering. Why are the three latest projects seemingly just frontend design?"* Fair question, but what's the fun in always taking the straight path? Each of these projects has a clear reason for *why* it was built and what real-world utility it brought.

TokenFoundry, for example, was created to bridge the gap between internal designers, brand ownership, and day-to-day operations with external development teams. Not very glamorous to some, but genuinely neat to have in your toolbox when you're juggling communications and projects across companies, external dev teams you've never spoken to before, brand changes discussed in hallways you weren't standing in because you were in an exam hall, and onboarding a non-technical designer who shouldn't have to think about what Webpack and Sass are.

There's also a lot more going on under the surface than the thumbnails suggest. *TokenCatalog* has its own token ingestion pipeline and "compiler", making it, at least to my knowledge, the most accurate and up-to-date publicly available Material Design 3 web library around. And *Material Motion Lab* exists because Google didn't disclose its animation curves and spring implementations, so I built a client-side FFmpeg WASM + OpenCV.js measurement harness to extract them from video recordings.

- **Confession 1:** How far these projects were pushed has a lot to do with chasing "perfection" and an ever-increasing bar for when something feels "done".
- **Confession 2:** Most of them started with either *"There's no way this is how bad it is. People actually work with this?"* or *"How hard could it be?"* (usually both).
- **Confession 3:** They have all thoroughly humbled me and kept me up countless nights wondering, *"Why can't I make this better?"*
- **Confession 4:** Really it just comes down to: *"I **can** make this better than what already exists if I put in the work."*
