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

## Verification record (2026-12-11, EC-W11)

Seven sites loaded over HTTPS, and each main button was followed.

* Dawai (`demo`): **Launch web app** opens the messenger. Other people are local profiles and nothing is delivered, so it is a demonstration.
* FM Orchestrator (`website`): a landing page that says it is the only public part. The dashboard and API are not deployed.
* FM OS (`app`): the page is the application itself (public edition).
* Gemira (`app`): **Open Gemira** opens the application; the guitar page played in the browser.
* Yoreline (`app`): **Start your family tree** opens the application; a fictional sample family can be loaded. `/sw.js` returned 404, so no offline use is claimed.
* Uvixel (`app`): **Open the editor** opens the editor, which created and painted a new document.
* Siara Studio (`website`): a pre-release website that states there is no downloadable build.

`xcess.fikrimarzuki.work` and `hexraft.fikrimarzuki.work` did not resolve, so neither project has a deployment or a link.


## Verification record (2026-12-13, EC-W12.2)

Eleven websites were confirmed by the owner. Eight resolved over HTTPS and were followed in a real browser; each gained its deployment and a link decision.

* CareerLens (`app`): **Open CareerLens** opens the workspace; **Load demo workspace** filled it with 60 sample jobs. Data stays in the browser.
* Qwikpad (`app`): **Open console** created a room, and a second browser joined it by room code as a controller. Physical phones and TVs are still untested, as the description says.
* Rekatory (`app`): the Studio and its generators open and edit in the browser; exports keep the "Fictional mockup" label.
* FMCode (`website`): a landing page. It says there is no public download and that the agent runs on a scripted test provider.
* Inksight (`website`): a landing page marked "in development, not released", with no download.
* FM Monorepo (`website`): the Atlas documentation site (architecture, journey, decisions). It is a read-only guide.
* Frequenora (`demo`): the Lab's Transmit page encodes a message and plays it; Receive asks for the microphone. Transfer between two physical devices is unconfirmed, so it is offered as a demo.
* Xymulate (`demo`): the workspace opens its APK inspection and web preview pages. Android 17 runs only in a third-party engine in its own window, and iOS and desktop are planned.

`beantrix.fikrimarzuki.work`, `hexraft.fikrimarzuki.work` and `xcess.fikrimarzuki.work` did not resolve, so those projects still have neither a deployment nor a link.

Each deployment is named after its subdomain. Eligibility decisions (hidden projects) and A–Z grants for the eight were re-issued with the official helpers' fingerprint functions and Gateway's own presentations, because a deployment is bound into both.

## Verification record (2026-12-22, Oh Baby Grow)

Oh Baby Grow changed from `app` to `website`. Its production hostname (`ohbabygrow.fikrimarzuki.work`) now serves only an informational landing page and a private-preview notice, because the health guidance and its translation are awaiting independent review. Both `/` and `/app` loaded over HTTPS and showed that notice. The project stays hidden from the planet view and keeps its A–Z publication. Return it to `app` only when the owner releases the application.
