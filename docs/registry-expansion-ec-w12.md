# Registry expansion EC-W12 (2026-12-12)

[Documentation index](README.md)

Five FM Work projects were prepared for public discoverability in Gateway Projects and the A–Z Showcase. All five are `listing: hidden`, so none joins a planet. Every repository is private and unlinked. Inksight's record already existed and was reused under its id; the other four are new. None has a website yet: no hostname resolved on 2026-12-12, so no deployment and no link decision is recorded.

| Project | Id | Record | Category | Stage |
| --- | --- | --- | --- | --- |
| Rekatory | `rekatory` | new | tools | studio for fictional mockups and synthetic data; not deployed |
| Inksight | `inksight` | existing | tools | writing assistant for macOS; documents and editor built, grammar checking and on-device AI planned |
| Xymulate | `xymulate` | new | tools | workspace for virtual-device testing; APK inspection with compatibility estimates and web previews; not a complete device emulator |
| Frequenora | `frequenora` | new | products | experimental data-over-sound app; no transfer between two physical devices confirmed |
| Beantrix | `beantrix` | new | games | Rust and Bevy technical graybox; no towers, enemies, waves or goals |

Every `status` is `active` with `lifecycle: in-progress`. The public stage is stated in each description.

## Identities

* Xymulate's repository is `app-xymulate`. The request called it `web-xymulate`; no repository or folder has that name.
* Beantrix is its own project. It shares no repository, deployment, tag or description with Wargamaya or Age of Mages, which stay unchanged.
* Frequenora is data transmission through sound, not a music platform, and carries no music tag. It is categorised as a product; the registry has no better fit for an experimental end-user tool.

## Existing record

Inksight was registered after EC-W11 (hidden, no repository, no deployment). It keeps its text and its Indonesian tagline, "Wawasan dalam setiap kata.". Three things changed: its repository `app-inksight` (private) was recorded, because it now exists; "TipTap" became "Tiptap", the vendor's spelling and the one other records use; and it gained a thumbnail.

## What was verified

* Each repository's remote head matched its local checkout, and GitHub answered only to the owner for all five.
* Features and technologies were read from the source at each pushed revision. A technology is listed only when a shipped package declares it and shipped code uses it. Xymulate lists no WebAssembly, because it ships none of its own and only links to a third-party engine. Frequenora lists no PWA or offline use, because it has no service worker.
* Verification claims follow each repository's own record. Rekatory and Inksight have no automated tests and no documented device runs. Xymulate's tests cover APK inspection, estimates and web previews, not real devices. Frequenora's round trips use simulated audio and a test microphone. Beantrix's checks are automated runs in Chrome and Edge plus a native smoke run; no person has played it.
* Beantrix went past M0.1: its repository holds M0.2, with optimized web builds, an FPS controller, versioned settings and a development-only asset lab. It has no gameplay loop.

## Thumbnails

All are 1280×720 WebP under 50 KB. None was composed or generated for this page.

| Project | Source | Bytes | SHA-256 (prefix) |
| --- | --- | ---: | --- |
| `rekatory` | Production build of the pushed revision, Messaging conversation generator with its fictional defaults and visible "Fictional mockup" notice | 35,498 | `cf39967682d06bb9` |
| `inksight` | The app's interface in browser-preview mode with a document I typed; the "Browser preview" banner and "No suggestions in this build" panel are visible | 40,474 | `f529a390d0cc0572` |
| `xymulate` | Production build of the pushed revision, Virtual devices page after adding the recommended generic set | 44,632 | `eb1ec1eaccb25936` |
| `frequenora` | Production build of the pushed revision, Transmit page at rest ("No live audio") | 22,566 | `fdc43f8f6cb8c0fa` |
| `beantrix` | The game's own committed native capture of the graybox; its HUD reads "Technical graybox (not gameplay)" | 24,028 | `807b108c411955d2` |

## Evidence

Eligibility decisions and grants were produced with `scripts/review-showcase-eligibility.mjs` and `scripts/review-showcase.mjs`, using Gateway's own catalog presentation and artwork digests. Before writing, that pipeline reproduced every existing grant. Each project was appended once to `showcases`, `showcaseEligibility` and `showcasePublication`; no existing entry changed. Technology approvals were produced with `scripts/review-showcase-technologies.mjs` and select each record's full list.

Totals: 100 projects (33 public), 104 A–Z memberships and grants, 66 eligibility decisions, 66 technology approvals, 84 website links (unchanged).

## Test repair

The published revision `1499d2a` failed nine tests: its project count, repository list and consumer mapping did not yet account for Inksight. They now state the current counts. The historical hash pins were not changed; `test/helpers/republished-evidence.mjs` removes exactly the five EC-W12 entries, then the nine EC-W11 entries, before comparing. `test/ec-w12-expansion.test.mjs` covers this release.

## Publication order

1. Review, commit and push this repository. Confirm that CI passes on that revision.
2. In Gateway, refresh the pinned snapshot against that exact published revision, check it, run the targeted tests, then commit and push.

Gateway's policy change (five ids in `lib/portfolio-policy.mjs`) and this revision belong together. A Gateway build that reads this registry with the previous policy fails closed: the five A–Z grants find no catalog presentation. Its previous deployment stays live.
