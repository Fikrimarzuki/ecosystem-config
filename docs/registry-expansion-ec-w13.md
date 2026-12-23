# Registry expansion EC-W13 (2026-12-25)

[Documentation index](README.md)

Qala is registered as one umbrella project, FM Recap as a planned project, and fifteen existing records were refreshed against what is committed and deployed. Nothing here promotes uncommitted work. No application repository was modified.

## Qala (`qala`, new)

One record for the `app-qala` repository: an umbrella website and seven independently deployable apps. It is `listing: hidden`, `status: active`, `lifecycle: in-progress`, destination `products`, with a private repository (unauthenticated GitHub requests answer 404). It joins Gateway Projects and A–Z and no planet.

| App | Directory | What works in the committed code | Waits for reviewed content |
| --- | --- | --- | --- |
| Qala Quran | `apps/qala-quran` | prayer times, qibla, bookmarks, notes, history, backups | Quran text, translations, recitation, tajweed |
| Qala Learn | `apps/qala-learn` | hifz planning and review schedule, tahsin log, outlines | Hijaiyah lessons, makharij teaching text |
| Qala Kids | `apps/qala-kids` | reader profiles, parent area and lock, reading settings, backups | stories, sessions, activities, daily duas |
| Qala Pilgrim | `apps/qala-pilgrim` | journey plans, checklists, notes, tawaf and sa'i counters, backups | manasik guide, duas, travel requirements |
| Qala Games | `apps/qala-games` | nothing playable outside the labelled demo | letters, words and questions for eight games |
| Qala Finance | `apps/qala-finance` | sadaqah and zakat-paid records, qurban goals, CSV, backups | zakat calculator rules and guidance |
| Qala Library | `apps/qala-library` | reading lists, package checking, backups | texts and curated reading paths |

The seven apps are described by the one record and are **not** registered as projects. The record states that no reviewed religious content is included, that content is withheld until qualified reviewers are named, and that nothing is deployed.

* **Repository:** `d1746a7`, one commit pushed 2026-12-25, clean tree.
* **Verified in a scratch clone** (the application repository was not touched): `pnpm check` (boundaries, deployment-config check, lint, format, typecheck, tests, build of all eight sites, production-bundle scan) exited 0. Unit tests: 1,299 passed (1 skipped) across 16 workspaces; the repository's own end-to-end suites (headless Chromium, Firefox, WebKit) were not re-run.
* **Deployment:** none of `qala`, `qala-quran`, `qala-learn`, `qala-kids`, `qala-pilgrim`, `qala-games`, `qala-finance` or `qala-library` resolved under `fikrimarzuki.work`, so the record has no `deployments`, there is no website link, and Support's `?project=qala` preselection does not apply yet.
* **Content review:** `docs/content/content-review.md` and `owner-requests.md` record that no reviewer is named for any domain, the Tanzil terms are not accepted and nothing is downloaded, QuranEnc permission is only drafted, and the Indonesian legal question (LPMQ) is open. The registry says none of that is resolved.
* **Technologies:** React, TypeScript, Vite, React Router (declared by every app), IndexedDB (`@qala/storage` backend) and PWA (`@qala/pwa`, a generated service worker and manifest). Vitest and Playwright are test tools and are not listed.
* **Consumer:** the website's Support/Gateway sync is recorded in `.github/consumers.json` as `app-qala` (compatible, `notify: false`). It does not read its own record yet.
* **Thumbnail:** headless capture of the production-built website's home page (1280×720 WebP, 44,156 bytes, SHA-256 `da8d5d369c37550b…`). It shows the name, the seven app names and no content claim.

## FM Recap (`fmRecap`, new, planned)

`status: active`, `lifecycle: planned` (the schema's planned-project representation), `listing: hidden`, destination `tools`. The description says it is an idea only. No `repository`, `deployments`, `technologies`, `assets` or showcase entries exist, because none is verified:

* `tool-fm-recap` is an empty folder, not a Git repository. `Fikrimarzuki/fm-recap` and `Fikrimarzuki/tool-fm-recap` both answered "not found" on 2026-12-25, and no registry record, consumer or document mentioned it. A new record was therefore needed, not a reused one.
* Remotion is not listed: the brief says it may be used, and nothing verifies a choice.
* It has no membership, eligibility decision, grant, technology approval or website link, so it is absent from Projects, A–Z and every planet until the owner approves publication and real showcase material exists. It also has no thumbnail for that reason.

**Consuming the registry from FM Recap.** The canonical data is the existing `dist/ecosystem.json` (and `config/production.json`); FM Recap needs no registry of its own and no history was rewritten.

* Project ids are stable camelCase keys (`qala`, `fmRecap`, …); a retrospective should key on them, never on names or repository names.
* Use `status`, `lifecycle` and `listing` as the facts they are: `lifecycle: planned` or an absent lifecycle with `status: active` are different things, and `listing: hidden` does not mean unpublished work is meant to stay secret in a private tool.
* Deployment links come only from `deployments` (`url`, or `subdomain` under `domains.primary`), and only the owner-approved `websiteLinks` actions say whether a link is an app, a demo or a website. A project with no `deployments` has no live site.
* Technologies are listed only when a shipped package declares them and shipped code uses them, so they are suitable as facts. Descriptions state their own limits: quote them whole rather than abridging.
* FM Recap should **exclude `fmRecap` from its own retrospective by default**. The registry holds no field for this and the schema rejects unknown properties, so the rule lives here and in `test/ec-w13-expansion.test.mjs`, not in a new field.

## Refreshed records

Each was checked against its repository's pushed HEAD (all clean and equal to their remotes except Qwikpad and Age of Mages, below), the live site where one exists, and its source. Ids, destinations, classifications, statuses and listings are unchanged.

| Project | Change | Reason |
| --- | --- | --- |
| `rekatory` | 52 → 104 generators in six studios; design editor, Scene Composer, custom generators, plugin/template packs, optional in-browser AI (WebLLM, WebGPU, Web Workers added); IP addresses replace "addresses" in the reserved-values sentence; limits stated | the deployed site is HEAD (`/_app/version.json` = `524f13d`) and says 104 |
| `xymulate` | Android now also runs inside the workspace as an experimental feature with a user-run local engine whose host is not published | M2 is committed and live; the old text said the engine only opens in its own window |
| `inksight` | grammar and spelling checking, offline dictionary, vocabulary notebook, optional on-device AI helper, extension and web editor are committed; what the owner has confirmed by hand is stated; Harper, llama.cpp, Dexie, WebAssembly added; thumbnail replaced | the old text said grammar and AI were "planned, not built"; the live site still carries the older copy |
| `xcess` | Smart Scan and the startup-disk Overview are committed; scanner limits stated; thumbnail replaced | the old text and thumbnail said it cannot scan |
| `fmOs` | one sentence: an Apple Silicon Mac edition exists in source as an undistributed local build | native desktop edition committed in `73ee780` |
| `fmOrchestrator` | visual workflows, Integration Hub, coordinated agents, observability, local container setup | M9–M16 committed in `18298e6`; Docker stays out of the stack list |
| `hexraft` | documents, attachments, time tracking, dashboards, automation, GitHub issue links; GitHub only tested against mocked responses | M6–M9 committed in `ab3bae7`; still not deployed (hostname does not resolve) |
| `jejakara` | search, GeoJSON, offline map packs; Tailwind CSS, Zustand, Zod added; thumbnail replaced | the old thumbnail showed an online basemap the public site cannot show (no map source is live); the new one is the production page's "No online map on this site" state |
| `qwikpad` | single-player and bots, gamepad PWA, hosted trial caveat; Tailwind CSS, Zustand, Zod, PWA added | committed M1.3 and M1.4; the description still named M1.1 work |
| `littleRoars` | first description (20 animals, six worlds, seven habitats, circus, guessing game); IndexedDB and Web Audio API added | the record had a tagline only; the live site is HEAD |
| `learning` | first description (counts recounted from source); Zod added | the record had a tagline only; its A–Z grant was stale at `803f25a` (see below) |
| `zketchly` | flowcharts and architecture diagrams, recovery, limits; Dexie, Zustand, Zod, React Router added | declared and used at HEAD |
| `ohBabyGrow` | counts, the pending medical and translation reviews, landing-only public site; Tailwind CSS and Dexie added; thumbnail replaced | the old thumbnail showed calls to action the public site no longer has |
| `beantrix` | a playable garden prototype with one map, one tower, one enemy type; thumbnail replaced by the project's own release-build capture | "technical graybox, nothing playable, not deployed" was false at `db10aa5` |
| `vynote` | workspaces, backups, local AI summaries, speaker detection (English meetings only), 0.3.1 unsigned personal beta; llama.cpp, sherpa-onnx, Next.js, Tailwind CSS added | committed in `992468c`; still no public installer |

Left unchanged on purpose: `dawai` (verified accurate), `ageOfMages` (description and stack accurate). Qwikpad's seven new games and visual upgrade, and Age of Mages' Verdant and developer-mode work, are uncommitted and appear nowhere.

## Evidence

Eligibility decisions were re-checked with `showcaseEligibilityFingerprint`, canonical grants with `showcaseFingerprint`, and presentation fingerprints with Gateway's own `catalogPresentations` and `artworkDigest` through the repository's `showcasePresentationFingerprint`. Before writing, that pipeline reproduced every existing grant except FM Learning's. Only these changed:

* Qala: appended once to `showcases`, `showcaseEligibility`, `showcasePublication` and `site/az-technology-approvals.json`.
* Fifteen presentation fingerprints, one for each refreshed record above: copy, links and artwork bytes are bound by Gateway's presentation digest. No eligibility or canonical fingerprint changed.
* Eight technology approvals, whose lists changed: `rekatory`, `inksight`, `jejakara`, `qwikpad`, `littleRoars`, `zketchly`, `ohBabyGrow`, `vynote`.

`test/helpers/republished-evidence.mjs` gained an EC-W13 layer that removes Qala and restores exactly the fifteen prior presentation values (only where the value is still the EC-W13 one), so every historical hash pin still proves that nothing else moved.

## A stale grant already in Config

At `803f25a` (published) FM Learning's A–Z grant did not match Gateway's presentation: the commit changed its tagline, stack and thumbnail without re-issuing the grant. A Gateway build that reads Config `main` strictly fails closed with "Missing or stale A–Z catalog presentation approval", and Gateway's previous deployment stays live. This was reproduced in a scratch copy of Gateway against `803f25a`; this release re-issues the grant. Gateway's checked-in snapshot is pinned to `d83d006`, a revision that no longer exists on any branch after the 2026-12-23 history rewrite; only its content hash matters to the snapshot check, but it should be refreshed against the published SHA.

## Thumbnails

All are 1280×720 WebP under 50 KB, none composed or generated.

| Project | Source | Bytes | SHA-256 (prefix) |
| --- | --- | ---: | --- |
| `qala` | Headless capture of the production-built website home page (scratch clone of `d1746a7`) | 44,156 | `da8d5d369c37550b` |
| `xcess` | The app's own committed M1.3 capture of Smart Scan (fixture folder, "In development" visible), fitted with light margins | 28,972 | `75cd36ca04dd99cd` |
| `inksight` | Headless capture of the web editor built from `be046e0`: a typed sentence with real Harper underlines and its suggestion popover | 45,780 | `4c62e6d6b5e0b403` |
| `jejakara` | Live production app at `/map` showing "No online map on this site" | 45,374 | `dec02e566b099d48` |
| `ohBabyGrow` | Live public landing page with its "Private preview" and "Independent review pending" notices | 48,390 | `1efadd68a34aea8d` |
| `beantrix` | The game's own committed release-build capture (Heartseed, seeds, "Wave 1/3") | 42,840 | `2863b93a389161c3` |

## Owner decisions left open

* **Beantrix website:** `beantrix.fikrimarzuki.work` resolves and serves the `db10aa5` build (the WebAssembly size matches), but its launcher still says "technical foundation, not gameplay" and no one has played it. No deployment or link was recorded; adding a `demo` or `website` action is the owner's call.
* **Inksight website:** the live page lags the code and still says grammar is not built.
* **Qwikpad repository:** `web-qwikpad` exists and is documented as private, but the record has no `repository` field (the website lists it as "Repository planned"). Recording it needs the owner to confirm visibility.
* **Age of Mages thumbnail:** it shows Windcrest, which was removed from the game; a replacement needs fresh owner approval and the collaborator's and asset-licence caveats still apply. No record text was changed.
* **FM OS thumbnail** (older look), **FM Learning thumbnail** (older layout) and **Dawai** were left: still honest.
* **AOM Assets:** not registered. A collaborator's private asset workspace, AI-assisted art with approval pending and separate reuse permission; it is better treated as a resource of `ageOfMages` if at all.

## Totals

102 projects (33 public), 105 A–Z memberships and grants, 67 eligibility decisions, 67 technology approvals, 92 website links (unchanged), 34 consumers (`app-qala` added). Qala and FM Recap raise the project count from 100.

## Publication order

1. Review, commit and push this repository. Confirm CI passes on that revision.
2. In Gateway, refresh the pinned snapshot against that exact published revision, run the checks, then commit and push together with the policy change (`qala` in `portfolioProjectIds` and `portfolioThumbnailIds`, `lib/portfolio-policy.mjs`).

A Gateway build that reads this registry with the previous policy fails closed: Qala's A–Z grant finds no catalog presentation. Gateway's previous deployment stays live until both steps are done.
