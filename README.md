<div align="center">

<img src="devki-logo.webp" alt="Devki International" width="96" />

# Devki International

**Corporate Events & MICE · UCPMP-Aware Pharma CMEs · Luxury & Intimate Weddings · Devki Foods & Caterer**

*Planned from New Town, Kolkata (700157) — Delivered across Eastern India & Pan-India.*

[![Website](https://img.shields.io/badge/Live%20Site-devkiinternational.co.in-11110f?style=flat-square)](https://devkiinternational.co.in/)
[![Hosting](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-6f877c?style=flat-square)](https://pages.github.com/)
[![CI](https://img.shields.io/badge/Checks-verify--site.mjs-2e7d32?style=flat-square)](.github/workflows/site-checks.yml)
[![Stack](https://img.shields.io/badge/Stack-Static%20HTML%20%2F%20CSS%20%2F%20JS-a48a61?style=flat-square)](#repository-structure)

</div>

---

## Overview

Official static website for **Devki International** (`devkiinternational.co.in`) and its in-house culinary division **Devki Foods & Caterer**, operated from **New Town, Kolkata - 700157**. Built with zero external build dependencies for fast mobile and desktop loading, editorial typography, interactive WebGL visuals, and single-window inquiry routing across WhatsApp, Official Email, Telegram, and Google Sheets CRM.

---

## Four Core Divisions

1. **Corporate Events & MICE** — Leadership offsites, annual galas, dealer meets, product launches, custom LED stage production, and venue blocks (`25–1,500+` delegates across Kolkata, Eastern India, and Pan-India metro hubs).
2. **UCPMP-Aware Pharma CMEs & Medical Symposia** — KOL roundtables, regional symposia, digital QR delegate check-in, compliant branding/staging, and itemized split GST invoicing separating educational logistics and hospitality.
3. **Luxury & Intimate Weddings** — Intimate single-function ceremonies (`Haldi / Mehendi / Reception`), full multi-function Kolkata weddings, and curated destination celebrations managed by one lead coordinator.
4. **Devki Foods & Caterer** — In-house kitchen team delivering corporate executive lunches, conference buffets, Bengali heritage spreads, live counters, and full wedding banquets (bookable standalone or bundled).

---

## Core Pages & Live Routes

| Page | Purpose | Live URL |
| :--- | :--- | :--- |
| **Main Website** | Overview of all 4 divisions, 4-step process, searchable lookbook, FAQ, and 24-hr quote form | [devkiinternational.co.in](https://devkiinternational.co.in/) |
| **Corporate & Pharma Desk** | B2B MICE & UCPMP-aware CME formats, compliance documentation, Eastern India hubs, and live dossier builder | [b2b-events.html](https://devkiinternational.co.in/b2b-events.html) |
| **Luxury & Intimate Weddings** | Ceremony packages, city/destination production options, and custom wedding brief builder | [weddings.html](https://devkiinternational.co.in/weddings.html) |
| **Devki Foods & Caterer** | Corporate catering, conference buffets, wedding feasts, and live counter brief builder | [catering.html](https://devkiinternational.co.in/catering.html) |
| **Legal** | Inquiry data handling & service terms | [PrivacyPolicy.html](https://devkiinternational.co.in/PrivacyPolicy.html) · [TermsofService.html](https://devkiinternational.co.in/TermsofService.html) |

---

## 3D MICE Stage Pre-Visualization & Interactive Studio (`#stage-studio`)

Visitors and corporate planners can inspect a live 3D plenary stage directly on the homepage (`index.html#stage-studio`, linked from `b2b-events.html`) before on-site fabrication:

- **Live Three.js GLB Stage (`assets/devki-mice-stage.glb`):** Dual-tier stage deck with LED fascia strips, 4-column box-truss lighting rig, overhead spotlights, panoramic LED wall, angled walnut louver wings, keynote lectern, fireside panel lounge, and VIP audience seating (`5,124` triangles, lazy-loaded via `IntersectionObserver` with an `18 KB` WebP poster fallback).
- **Off-Thread Web Worker Motion (`assets/stage.worker.js`):** Procedural golden-angle orbital formations (`Rings`, `Fields`, `Grids`, `Trails`) computed off the main UI thread using transferable `Float32Array` buffers.
- **Interactive Stage Controls (`assets/stage-studio.js`):** Real-time switching across 4 camera angles (`Orbit 360`, `Crane`, `Turntable`, `Hero 3/4`), 4 lighting themes (`Plenary Cyan`, `Gala Gold`, `CME Crisp`, `Wedding Ivory`), 4 optical FX modes (`Off`, `Flare`, `Prism`, `Bend`), and one-click pre-filling of the selected configuration into the `#inquiry` quote brief.

---

## Static Production & CI Architecture

This repository deploys directly as a **stateless static site on GitHub Pages** (`https://devkiinternational.co.in/`):

### Implemented Frontend, Performance & Reliability Controls
- **Media & CLS Optimization:** Native WebP brand and gallery media (`devki-logo.webp` and `&fm=webp`), lazy loading for off-screen images, shimmer skeleton loaders (`.is-loading` cleared on load), and explicit `width`/`height` attributes on static `<img>` elements to eliminate layout shifts.
- **Responsive UX & Interactive Controls:** Mobile-first CSS grid layouts, debounced lookbook filtering (`debounce()` on `#gallerySearch` in `index.html`) paired with an empty-state reset view (`#galleryEmpty`), cross-document `@view-transition` + `speculationrules` prerendering, and optimistic UI confirmation across inquiry channels.
- **Single-Window Lead Dispatch (`assets/site.js`):** Structured brief formatting and routing to **WhatsApp** (`+91 89109 88797`), **Official Email** (`info@devkiinternational.co.in` with clipboard fallback), and **Telegram** (`@devki_international_bot`), alongside background logging to the external Google Apps Script CRM webhook (`no-cors` `fetch` with `sendBeacon` fallback).
- **SEO & AI Discovery:** `@graph` JSON-LD (`WebSite`, `EventPlanner`, `LocalBusiness`, `OfferCatalog`, `Service`, `BreadcrumbList`), Open Graph metadata, `sitemap.xml`, `robots.txt` (`Content-Signal`), and `llms.txt`.
- **Automated CI Verification:** GitHub Actions (`.github/workflows/site-checks.yml`) runs `node tests/verify-site.mjs` on every push and pull request to verify JS syntax, JSON-LD / `speculationrules` validity, required assets, image `width`/`height`/`alt` attributes, internal links, and search/WebP hooks.

### Architecture Scope (Static Hosting vs. Backend Services)
- Because `Devki-International` is a public static website with no user accounts, login sessions, or custom SQL database, server-side backend patterns (Redis caching, SQL injection guards, Argon2id password hashing, RBAC, session cookies, horizontal API load balancing, job queues, OpenTelemetry API tracing, or automated database rollbacks) do not run inside this static repo.
- GitHub Pages provides immutable Git-backed deployments and stateless edge serving; placing DNS behind Cloudflare Free proxy enables guaranteed edge Brotli compression, WAF rate limiting, and custom response headers without maintaining an origin server.

---

## Repository Structure

```text
Devki-International/
├── index.html                        # Flagship landing page, searchable lookbook, FAQ & quote form
├── b2b-events.html                   # Corporate MICE & UCPMP-aware Pharma CME desk
├── weddings.html                     # Luxury & intimate weddings page
├── catering.html                     # Devki Foods & Caterer page
├── PrivacyPolicy.html                # Privacy policy (noindex)
├── TermsofService.html               # Terms of service (noindex)
├── assets/
│   ├── site.js                       # Shared WhatsApp, Email, Telegram, debounce, skeleton & CRM helpers
│   ├── stage-studio.js               # Interactive Three.js 3D Stage Studio, camera/theme switcher & rolling metrics
│   ├── stage.worker.js               # Off-thread procedural Web Worker generating transferable particle formations
│   ├── devki-mice-stage.glb          # Y-up metric glTF 2.0 3D Corporate MICE Stage model (5,124 tris)
│   └── devki-mice-stage-poster.webp  # Optimized WebP fallback poster for 3D Stage viewport
├── tests/
│   └── verify-site.mjs               # Automated HTML, JS, JSON-LD, CLS image & link smoke checks
├── .github/
│   └── workflows/site-checks.yml     # CI workflow running verify-site.mjs on push/PR
├── vendor/
│   └── webgl-fluid-simulation/       # Interactive background fluid canvas
├── devki-logo.jpg                    # Open Graph & Apple touch icon
├── devki-logo.webp                   # Optimized WebP brand asset
├── favicon.svg                       # SVG site icon
├── llms.txt                          # Machine-readable site & division summary
├── robots.txt                        # Crawler & Content-Signal directives
├── sitemap.xml                       # XML sitemap for core pages
└── CNAME                             # Custom domain (devkiinternational.co.in)
```

---

## Local Verification & Preview

Run automated smoke, schema, CLS image, and local reference checks:

```bash
node tests/verify-site.mjs
```

Preview locally with a static server:

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

Pushing commits to `main` deploys automatically via **GitHub Pages** to `https://devkiinternational.co.in/`.

> **Tip for switching to proprietary event photos:** Add your photos under `/images/` matching the gallery paths in `index.html`, then set `USE_LOCAL_GALLERY = true`.

---

## Planning Desk & Direct Contact

- **Legal Entity:** Devki International
- **Culinary Division:** Devki Foods & Caterer
- **Office Address:** New Town, Kolkata - 700157, West Bengal, India
- **Operating Hours:** Daily, 09:00 – 21:00 IST
- **WhatsApp Desk:** [+91 89109 88797](https://wa.me/918910988797)
- **Landline:** `033-3578-9022`
- **Official Email:** [info@devkiinternational.co.in](mailto:info@devkiinternational.co.in)
- **Telegram Desk:** [@devki_international_bot](https://t.me/devki_international_bot)
