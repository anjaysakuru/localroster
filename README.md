<div align="center">

# LocalRoster

**Turn a handshake NIL deal into a structured campaign — and two ready-to-send PDFs — in under 60 seconds.**

A deal and brief generator built for local small businesses (restaurants, gyms, auto shops, local retail) that sponsor hometown college athletes.

[**Live demo →**](https://localroster-phi.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-15-0b1b33?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0b1b33?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-0b1b33?logo=tailwindcss)
![Client-side only](https://img.shields.io/badge/data-100%25%20in%20browser-10b981)
![License: All Rights Reserved](https://img.shields.io/badge/license-All%20Rights%20Reserved-f59e0b)

![LocalRoster workspace](docs/screenshots/workspace.png)

</div>

---

## Contents

- [Why LocalRoster](#why-localroster)
- [Features](#features)
- [How it works](#how-it-works)
- [Suggested price range](#suggested-price-range)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Privacy](#privacy)
- [Disclaimer](#disclaimer)
- [Copyright & license](#copyright--license)

---

## Why LocalRoster

College athletes often get **3–5x the engagement** of typical influencers, plus real hometown loyalty and foot traffic. But most local NIL deals are still a handshake and a text message: no clear deliverables, no FTC disclosure, no paper trail.

LocalRoster gives a business owner a simple guided form. It produces:

| Output | Who it's for | What's in it |
|---|---|---|
| **Sponsor Agreement PDF** | Business + athlete | One-page, plain-English contract: scope, deliverables, pay, FTC rules, contractor status, signature lines |
| **Athlete Locker-Room Brief PDF** | Athlete | One-page cheat sheet: what to post, due dates, required `@mentions` and `#ad` tags, talking points |
| **SMS Summary** | Athlete's phone or DMs | A clean text recap, copied to the clipboard in one click |

---

## Features

**Guided 4-step form**
1. **Business & Athlete:** business details, athlete, sport, school, followers and average likes/views.
2. **Campaign:** reels, story series with a promo code, in-person appearances, a custom menu item ("The Robinson Bowl"), and 30-day ad usage rights.
3. **Pay & Dates:** cash, free product value, promo commission, dates and payment terms.
4. **Compliance:** pre-checked NCAA/state NIL, FTC `#ad`, and $600+ reporting reminders.

**Live preview.** The agreement, brief and SMS update as you type.

**Engagement calculator.** Shows the athlete's engagement rate next to the ~1.5% influencer benchmark. Empty or zero inputs show a hint instead of an error.

**Sport-aware price range.** Suggests a fair amount to pay based on sport popularity and social reach. See [below](#suggested-price-range).

**Load Sample Deal.** One click fills in an Austin taco shop sponsoring a track athlete ($450 + $200 in meals), so anyone can try it right away.

**Works on phones.** Split screen on desktop, tabs on mobile.

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile view" width="300">
</p>

---

## How it works

```
Fill in the form  ──►  Live preview updates  ──►  Download PDFs / copy SMS
     (browser)              (browser)                  (browser)
```

Everything runs in the browser. There is no server, database, login, or API key. Your draft is saved in your browser's local storage so a refresh doesn't lose it.

---

## Suggested price range

Step 3 suggests a range for what the business should pay (cash + product value). It also rates the current offer as **low**, **fair**, or **premium**. A **Use midpoint** button sets the cash amount for you.

![Price range card](docs/screenshots/price-range.png)

**Three inputs drive the price:**

1. **Sport popularity.** Each sport has a tier and a price weight:

   | Tier | Sports | Weight |
   |---|---|---|
   | Marquee | Football, Men's Basketball | 1.55–1.6x |
   | High-Growth | Women's Basketball, Gymnastics, Volleyball, Softball | 1.2–1.4x |
   | Established | Baseball, Ice Hockey, Soccer | 1.0–1.1x |
   | Community | Track & Field, Swimming, Wrestling, Lacrosse, Tennis, Golf, Rowing, Cross Country | 0.8–0.95x |

2. **Follower count.** About **$12 per 1,000 followers** for each post (minimum $40).
3. **Engagement.** Above the 1.5% benchmark raises the price, below lowers it (between 0.7x and 1.8x).

Appearances, promo codes, item naming and ad usage rights add their own amounts. The range runs from 75% to 135% of the estimate.

**Example (sample deal):** track athlete with 8,400 followers and 7.4% engagement → **$425–$750**, so the $650 offer is fair. The same athlete as a football player → **$750–$1,350**, so $650 is low.

> **Note:** These numbers are rules of thumb, not market data. Use the range as a starting point for a conversation. All the weights live in [`src/lib/pricing.ts`](src/lib/pricing.ts) and are easy to adjust.

---

## Getting started

**Requirements:** Node.js 18.18 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx         Page metadata and fonts
│   ├── page.tsx           App shell: state, saving, actions, desktop/mobile layout
│   └── globals.css        Theme colors (navy, emerald, amber)
├── components/
│   ├── Wizard.tsx         The 4-step form
│   ├── Preview.tsx        Live agreement / brief / SMS preview
│   ├── PriceRange.tsx     Suggested price range and sport tier cards
│   ├── EngagementBadge.tsx
│   └── ui.tsx             Shared inputs, toggles and checkboxes
└── lib/
    ├── deal.ts            Deal data, sample deal, engagement math, SMS text
    ├── pricing.ts         Sport tiers and price-range estimate
    └── pdf.ts             One-page PDF generation (jsPDF)
```

**Built with:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, and [jsPDF](https://github.com/parallax/jsPDF).

---

## Deployment

The live app runs on Vercel. It's a static, client-only Next.js app, so no environment variables are needed.

```bash
npx vercel deploy --prod
```

Any host that supports Next.js (Vercel, Netlify, etc.) will work.

---

## Privacy

- No accounts, no database, no tracking of deal data.
- Deal details stay in your browser's local storage. **Reset** clears them.
- PDFs are generated on your device and never uploaded.

---

## Disclaimer

LocalRoster creates **templates and reminders, not legal advice.** NIL rules vary by state, conference and school. Always check the agreement against the athlete's school NIL policy, and talk to a lawyer for anything significant. Price suggestions are estimates only.

---

## Copyright & license

**© 2026 Anjay Sakuru. All Rights Reserved.**

LocalRoster, including its source code, design, written content, pricing model and documentation, is proprietary. This is **not** open-source software.

You may not copy, modify, distribute, sell, or create derivative works from any part of this project without prior written permission from the copyright holder. Using the hosted app at [localroster-phi.vercel.app](https://localroster-phi.vercel.app) does not grant any rights to the code or design.

"LocalRoster" is a name and mark of Anjay Sakuru and may not be used without permission.

See [`LICENSE`](LICENSE) for the full terms. For permission requests, contact [@anjaysakuru](https://github.com/anjaysakuru).
