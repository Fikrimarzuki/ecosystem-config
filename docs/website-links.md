# Website link decisions

[Documentation index](README.md)

[config/website-links.json](../config/website-links.json) is the one place that decides whether a project's registered website is linked, and what the link is called. It is assembled as the top-level `websiteLinks` array. This repository's website and Gateway both read it; neither keeps its own list.

| `action` | Meaning | Button |
| --- | --- | --- |
| `app` | The page, or its main button, opens a working application | Open app |
| `demo` | A demonstration, prototype or simulator with sample data | View demo |
| `website` | A landing, informational or pre-release page | Visit website |
| `withheld` | Do not link until the owner releases it | none |

A project without an entry is offered as a website.

## Rules

* A decision never publishes a project, creates a deployment or exposes a repository. It only applies where a project is already shown.
* A private repository is not a reason to withhold a website. Neither is a Paused status or unfinished work.
* `withheld` needs the owner's approval to remove. No project is withheld at present.
* Never capture a live pairing code, sign-in code or account data in a thumbnail. Mask it before the capture.
* Consumers must not treat a registry without `websiteLinks` as permission to link everything.
* Decisions are recorded here, in a public file. Do not add private reasons or notes.

## Changing a decision

1. Check the page yourself: that it loads, and that its main button does what the label will say.
2. Edit the file, then run `pnpm build`, `pnpm validate` and `pnpm test`.
3. Changing an `action` between `app`, `demo` and `website` needs nothing else. Adding or removing `withheld` for an A–Z project changes its Gateway presentation, so re-approve its presentation fingerprint with `scripts/review-showcase.mjs`.

## Verification record (2026-11-28)

All 74 registered deployment URLs returned HTTP 200 and rendered a page. App and demo decisions were confirmed by following each page's main button. Keranjoo, Urusaha and Yunivisi were released: their hostnames had not resolved when they were withheld.

On the same day the owner approved the Momee, Quibiq and FM Watch links. FM Watch's thumbnail showed an expired pairing code, so it was recaptured with the code masked.

The owner then confirmed the Wedding Vendor Scraper landing page at `wedding-vendor-scrapper.fikrimarzuki.work` (the double "p" is intentional). It describes a locally run tool, so its link is `website`, never `app`.

## Verification record (2026-12-01)

Interaya (`demo`), Jejakara (`website`) and Vibecade (`app`) loaded over HTTPS. Interaya's demo workspace opened and its main sections rendered. Vibecade showed its game library. Jejakara's map screen opened but reported its online map source as unavailable, so it is offered as a plain website until a production tile source is configured.

Scriptoria (`demo`) was added on 2026-12-01: its landing page loaded and **Play now** opened the game menu; a new character reached the first combat sector.

## Verification record (2026-12-03, WEB-02)

Wargamaya (`website`) was added with its first deployment: the Vercel project `game-wargamaya` (Root Directory `apps/web`) built and served every page in English and Bahasa Indonesia, the simulator pages and a real 404, and its main buttons stay on the landing site; nothing playable is offered. At the time of this change `wargamaya.fikrimarzuki.work` had no DNS record yet, so publish this change only after that hostname loads over HTTPS. The record also became `listing: public` so Support can preselect it; Gateway keeps it catalog-only (no Games planet slot), which must be deployed before this change is published.

## Verification record (2026-12-03, EC-UX1.6)

AI Lab (`app`) was added with its deployment: the home page, both language entries and the experiments page loaded over HTTPS, and the home page's main button is **Start learning** in the academy itself. `/sw.js` returned 404, so no offline use is claimed.
