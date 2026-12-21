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
| **Deadline reminders** | Optional emails 14 and 3 days before UCR, IFTA and Form 2290 are due. One click stops them. |
| **DOT / MC lookup** | Look up a carrier's status, authority and insurance on file, from FMCSA's daily public data. |
| **Which brokers will take me?** | Enter how long you've had your authority and what insurance you carry, and see how you line up with what 15 freight companies ask for. |
| **Ask the Dispatcher** | Type a question and get pointed to the right page or tool. |
| **Guides** | 11 short guides on what new carriers really ask: Motus problems, UCR, IFTA, broker setup, fake FMCSA emails, and why everyone calls you after you get a DOT number. |
| **My Company** | An optional account that keeps your checklist and deadlines on every device. No password, and one button deletes it all. |
| **Turbo Health** | Is it the turbo, or something cheaper? What to check first. |
| **Rocco** | "Lost on Christmas Eve," a short story series starring a raccoon trucker. |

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

## Picking what to write

Topics come from what truckers actually ask, not guesses. Sam answers questions in trucking Facebook groups and YouTube comments, and every question seen there is counted by topic. Each topic then gets a score: how often people ask it, plus how much it's searched on Google. A topic asked about again and again becomes the next guide or video, even when Google searches are low, because people with that problem ask other truckers instead.

## How it's built

### The site

Truckling is a Next.js site hosted on Vercel. Here's what happens when someone looks up a carrier:

```mermaid
flowchart TD
    A["You enter a USDOT or MC number"] --> B["Truckling checks the format"]
    B --> C["Quick check:<br>monthly company file + authority file"]
    B --> D["Full check:<br>company census file + authority file"]
    C --> E["Basics show first"]
    D --> F["USDOT status and safety rating fill in"]
    E --> G["One results page, with the data's date<br>and links to confirm it on FMCSA's sites"]
    F --> G
```

Both checks start at the same time, because the full file can be slow. All of the data comes from FMCSA's public files, and answers are saved for a few hours so repeat lookups are faster.

### The videos

Each guide can have a short video hosted by the raccoon. Four are live, on the lookup, UCR, IFTA and "Motus is stuck" pages, built into the page so search engines can show them too.

They're made to be cheap without looking cheap:

```mermaid
flowchart TD
    A["Script, with every fact checked<br>against the live site"] --> B["Voice: one custom raccoon voice<br>for every video"]
    A --> C["Site screens animated<br>from the real pages"]
    B --> D["Only the talking shots are generated:<br>a still picture plus the voice line"]
    A --> E["Music and sound effects<br>made in code, nothing to license"]
    C --> F["Edit on Sam's computer with ffmpeg,<br>mouth timing lined up to the voice"]
    D --> F
    E --> F
    F --> G["Automatic check"]
    G --> H{"Sam reviews it"}
    H -->|"Needs work"| F
    H -->|"Approved"| I["YouTube Short, then onto its guide page"]
```

The automatic check reuses the speech-to-text setup from a video clipping app Sam built earlier. It:

- **Listens twice.** One pass knows trucking terms like USDOT and FMCSA, and the other doesn't. Where they disagree, a viewer might mishear the word too.
- **Looks for mistakes** like dead air, black screens and frozen frames, and measures the loudness.
- **Saves timestamped stills,** so every scene can be looked over without scrubbing through the video.

It reports problems and never changes the video. The checker runs on Sam's computer and isn't part of this repo.

### Rocco: the story series

[Rocco](https://trucklinghq.com/rocco) is a raccoon trucker trying to get home for Christmas Eve, told in four short episodes in a stop-motion look. It's for entertainment, not lessons, and the name on his trailer is trucklinghq.com.

Each episode is storyboarded first from still pictures and the recorded voices, which costs almost nothing. Only the shots that earn it get turned into moving video, and the rest stay as stills with slow camera moves. New episodes are added to the site by adding one entry in `src/content/rocco.ts`.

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
| `src/content/` | Checklist, guides, turbo, video and Rocco episode content |
| `src/lib/deadlines.ts` | Deadline rules, tested in `tests/deadlines.test.mts` |
| `src/lib/carrier/` | FMCSA open data lookup, with an optional live API |
| `src/lib/chat/` | Ask the Dispatcher: search, safety checks, and the AI settings (AI is off) |
| `src/lib/company.ts` | The only details an account can save (accounts are hidden unless sign-in keys are set) |
| `src/lib/ads.ts` | One switch for ad spots (off) |

**AI model test.** `npm run model-test` asks each low-cost model the same 20 questions and prints accuracy and cost. Not run yet, so AI stays off.

</details>

© 2026 Truckling. All rights reserved. The code is public to read. The Truckling name and raccoon artwork aren't free to reuse.
