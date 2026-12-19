# Truckling

**A free, step-by-step guide for people starting and running a small U.S. trucking company.**

Visit: [trucklinghq.com](https://trucklinghq.com)

![Truckling home page, with a raccoon dispatcher in a headset](docs/screenshots/home.png)

New carriers drown in paperwork: USDOT numbers, MC authority, BOC-3, UCR, IFTA. Miss a date and a truck can sit. Truckling turns all that into short steps, reminders and free tools, hosted by a raccoon dispatcher.

## What it does

| | |
|---|---|
| **Startup checklist** | Nine steps in order. Each one links to the official page where you file. |
| **Deadline tracker** | Enter a USDOT number and get your own dates in green, amber or red, plus a calendar download. |
| **DOT / MC lookup** | Look up a carrier's status, authority and insurance on file, from FMCSA's daily public data. |
| **Ask the Dispatcher** | Type a question and get pointed to the right page or tool. |
| **Guides** | Short answers to common questions, like spotting a fake FMCSA email. |
| **My Company** | An optional account that keeps your checklist and deadlines on every device. No password, and one button deletes it all. |
| **Turbo Health** | Is it the turbo, or something cheaper? What to check first. |

<p>
  <img src="docs/screenshots/tracker.png" width="49%" alt="Deadline tracker with color-coded due dates">
  <img src="docs/screenshots/lookup.png" width="49%" alt="Carrier lookup result">
</p>

## Why you can trust it

- **Every rule is checked against an official source** and shows a "last verified" date. See the [verification log](docs/verification-log.md), including what couldn't be confirmed.
- **Private by design.** No SSNs, USDOT PINs or passwords, ever. Tracker details stay in your browser unless you sign in, and then only three things are saved. The lookup leaves out owners' names, phones, emails and street addresses.
- **Independent.** Truckling is not affiliated with FMCSA, USDOT or any government agency. It never files anything for you.

## Adding a guide

Before drafting one, read and follow the rules in [docs/guide-topics.md](docs/guide-topics.md). Drafts wait on a branch until Sam approves them.

## Who built it

[Sam](https://trucklinghq.com/about), a business developer in Mesa, Arizona, with [Claude Code](https://claude.com/claude-code).

---

<details>
<summary><strong>For developers</strong></summary>

Next.js 16 (App Router), React 19, TypeScript and plain CSS. Hosted on Vercel.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # deadline rules, lookup parsing, forms, chat and account rules
npm run build
```

No settings are needed to run it locally. Optional ones are listed in [.env.example](.env.example).

| Where | What |
|---|---|
| `src/content/` | Checklist, turbo and video content |
| `src/lib/deadlines.ts` | Deadline rules, tested in `tests/deadlines.test.mts` |
| `src/lib/carrier/` | FMCSA open data lookup, with an optional live API |
| `src/lib/chat/` | Ask the Dispatcher: search, safety checks, and the AI settings (AI is off) |
| `src/lib/company.ts` | The only details an account can save (accounts are hidden unless sign-in keys are set) |
| `src/lib/ads.ts` | One switch for ad spots (off) |

**AI model test.** `npm run model-test` asks each low-cost model the same 20 questions and prints accuracy and cost. Not run yet, so AI stays off.

</details>

© 2026 Truckling. All rights reserved. The code is public to read. The Truckling name and raccoon artwork aren't free to reuse.
