<div align="center">

<img src="devki-logo.jpg" alt="Devki International" width="96" />

# Devki International

**Corporate Events & MICE · UCPMP-Aware Pharma CMEs · Luxury & Intimate Weddings · Devki Foods & Caterer**

*Planned from New Town, Kolkata (700157) — Delivered across Eastern India & Pan-India.*

[![Website](https://img.shields.io/badge/Live%20Site-devkiinternational.co.in-11110f?style=flat-square)](https://devkiinternational.co.in/)
[![Hosting](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-6f877c?style=flat-square)](https://pages.github.com/)
[![Stack](https://img.shields.io/badge/Stack-Static%20HTML%20%2F%20CSS%20%2F%20JS-a48a61?style=flat-square)](#repository-structure)

</div>

---

## Overview

Official static website for **Devki International** (`devkiinternational.co.in`) and its in-house culinary division **Devki Foods & Caterer**. Built with zero external build dependencies for fast mobile and desktop loading, editorial typography, interactive WebGL fluid visuals, and frictionless inquiry routing across WhatsApp, Email, Telegram, and Google Sheets CRM.

---

## Core Pages & Divisions

| Page | Purpose | Live URL |
| :--- | :--- | :--- |
| **Main Website** | Overview of all 4 divisions, 4-step workflow, searchable lookbook, FAQ, and 24-hr quote form | [devkiinternational.co.in](https://devkiinternational.co.in/) |
| **Corporate & Pharma Desk** | B2B MICE formats (25–1,500+ delegates), UCPMP-aware split GST billing, QR check-in, and live scope builder | [b2b-events.html](https://devkiinternational.co.in/b2b-events.html) |
| **Luxury & Intimate Weddings** | Intimate ceremonies (Haldi/Mehendi/Reception), city weddings, destination celebrations, and wedding brief builder | [weddings.html](https://devkiinternational.co.in/weddings.html) |
| **Devki Foods & Caterer** | Corporate lunches, conference buffets, wedding banquets, Bengali spreads, and live counters | [catering.html](https://devkiinternational.co.in/catering.html) |
| **Legal** | Inquiry data handling & service terms | [PrivacyPolicy.html](https://devkiinternational.co.in/PrivacyPolicy.html) · [TermsofService.html](https://devkiinternational.co.in/TermsofService.html) |

---

## Key Features

- **Division-Specific Scope Builders:** Interactive live brief previews on `b2b-events.html`, `weddings.html`, and `catering.html` plus a 24-hour quote form on `index.html`.
- **Multi-Channel Lead Dispatch (`assets/site.js`):** Optimistic UI confirmation across **WhatsApp** (`+91 89109 88797`), **Official Email** (`info@devkiinternational.co.in` with clipboard fallback), and **Telegram** (`@devki_international_bot`), while logging leads to a Google Apps Script CRM webhook.
- **Performance & UX Polish:** Lazy-loaded **WebP** images (`devki-logo.webp` + `&fm=webp` gallery/card media), shimmer skeleton loaders, explicit image dimensions to prevent layout shifts, debounced lookbook search with empty-state reset, and `@view-transition` page transitions.
- **SEO & AI Search Readiness:** Includes `@graph` JSON-LD (`WebSite`, `EventPlanner`, `LocalBusiness`, `Service`, `BreadcrumbList`), Open Graph tags, `speculationrules`, `sitemap.xml`, `robots.txt` (`Content-Signal`), and `llms.txt`.
- **Automated CI Verification:** GitHub Actions (`.github/workflows/site-checks.yml`) runs `tests/verify-site.mjs` on every push/PR to validate JS syntax, JSON-LD, image dimensions, and internal links.

---

## Repository Structure

```text
Devki-International/
├── index.html                        # Flagship landing page, lookbook, FAQ & quote form
├── b2b-events.html                   # Corporate MICE & UCPMP-aware Pharma CME desk
├── weddings.html                     # Luxury & intimate weddings page
├── catering.html                     # Devki Foods & Caterer page
├── PrivacyPolicy.html                # Privacy policy (noindex)
├── TermsofService.html               # Terms of service (noindex)
├── assets/
│   └── site.js                       # Shared WhatsApp, Email, Telegram, debounce, skeleton & CRM helpers
├── tests/
│   └── verify-site.mjs               # Automated HTML, JS, JSON-LD, image-dimension & link smoke tests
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

## Local Preview, Checks & Deployment

Run the automated smoke/schema/link check locally:

```bash
node tests/verify-site.mjs
```

Preview locally with any static server:

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

Pushing commits to `main` publishes automatically via **GitHub Pages** to `https://devkiinternational.co.in/`.

> **Tip for adding proprietary photos:** Place local photos under `/images/` matching the gallery naming pattern in `index.html`, then set `USE_LOCAL_GALLERY = true`.

---

## Planning Desk

- **Legal Entity:** Devki International
- **Office:** New Town, Kolkata - 700157, West Bengal, India
- **Hours:** Daily, 09:00 – 21:00 IST
- **WhatsApp:** [+91 89109 88797](https://wa.me/918910988797)
- **Landline:** `033-3578-9022`
- **Email:** [info@devkiinternational.co.in](mailto:info@devkiinternational.co.in)
