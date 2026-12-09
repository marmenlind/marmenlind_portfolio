---
title: 'B2B Scan-to-Order'
date: 2025-11-30
description: 'Android proof of concept for barcode-driven B2B ordering.'
summary: 'Android proof of concept for barcode-driven B2B ordering, integrating ML Kit scanning with product lookup, order handling, and synchronization.'
year: 'November 2025'
discipline: 'Kotlin / Android / Firestore / REST'
featured: false
weight: 90
external_url: 'https://github.com/marmenlind/Scan2Go_PoC'
youtube_short: '-f4jlpWfxGo'
short_highlights:
  - 'On-device barcode scanning via Google Code Scanner (ML Kit) for walk-the-floor restocking.'
  - 'Real-time cart totals and order history synced with Cloud Firestore snapshot listeners.'
  - 'Retrofit fallback to the OpenFoodFacts API when a scanned product is missing from the catalog.'
---

<p class="project-links flex flex-wrap gap-4"><a class="inline-flex items-center gap-2 no-underline" href="https://github.com/marmenlind/Scan2Go_PoC" target="_blank" rel="noopener noreferrer"><img class="project-github-icon size-8" src="/assets/img/github-invertocat.svg" alt=""/> <span class="underline decoration-1 underline-offset-3">GitHub repository</span><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a></p>

As the final project in the "Mobile Applications" course, I developed a native Android application (proof of concept) that ports Sevan's existing B2B platform to a mobile environment.

The goal was to turn the web experience into an app that makes use of the device's hardware to simplify order flows and reduce friction for field sales reps and customers in retail and restaurants.

The app is built in Kotlin with Jetpack Compose and uses a serverless Firebase architecture for authentication (Google OAuth) and real-time persistence.

<div class="my-6 max-w-md">
  <div class="relative aspect-square w-full overflow-hidden border border-neutral-300 bg-black">
    <iframe
      class="absolute inset-0 h-full w-full"
      src="https://www.youtube-nocookie.com/embed/-f4jlpWfxGo?rel=0&modestbranding=1"
      title="B2B Scan-to-Order video demo"
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen></iframe>
  </div>
  <p class="type-meta mt-2"><a class="inline-flex items-center gap-1" href="https://youtube.com/shorts/-f4jlpWfxGo" target="_blank" rel="noopener noreferrer"><span class="underline decoration-1 underline-offset-3">Watch on YouTube</span><span class="material-symbols-outlined text-base! leading-none" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in new tab)</span></a></p>
</div>

## For whom?

- The solution is designed for field sales reps, restaurant managers, and store owners who manage physical inventory.

## Why?

- The problem with standard e-commerce sites on mobile is that restocking requires manual catalog searches or memorizing article numbers out on the store floor.
- This app enables a mobile workflow: at an empty shelf, you scan the barcode and the item goes straight into the cart. No UI navigation is required, reducing the gap between the distributor's internal naming and the physical product labels.
- Product missing? Let the customer easily submit a request -> market signals with a single click.

## How?

- **Architecture:** The MVVM pattern is used to separate UI from business logic, which is needed to manage asynchronous state between the hardware scanner and network resources.
- **UI:** Jetpack Compose (Material 3) for declarative UI management.
- **Backend:** Cloud Firestore (NoSQL) for handling product catalogs, sessions, and order history.
- **Scanning:** Integrated Google Code Scanner (ML Kit) via Play Services. Runs locally (on-device processing) to support lower-end hardware.
- **Hybrid API:** Fallback logic implemented via Retrofit. If an item is missing in Firestore, asynchronous requests are made to the OpenFoodFacts REST API. On a match, the user can initiate a stock request through the app.
- **Real-time state:** The cart uses Firestore snapshot listeners. This ensures application state (such as price and quantity) syncs reactively without manual REST calls or reloads when switching screens.

## A final note on architecture and security in case anyone actually reads all of this 😊

Although this purely client-based, serverless architecture (BaaS) is effective for a PoC or an internal tool, it would of course not be suitable for a public consumer application. In a production environment, letting the client handle pricing and cart logic introduces security risks.

To scale the solution for public use, I would move the checkout and price validation logic to a secure server-side environment, such as Google Cloud Functions in this case, to guarantee data integrity, prevent tampering, and safely handle complex race conditions in inventory status.
