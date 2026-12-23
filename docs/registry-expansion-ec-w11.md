# Registry expansion EC-W11 (2026-12-11)

[Documentation index](README.md)

Nine FM Work projects were prepared for public discoverability in Gateway Projects and the A–Z Showcase. All nine are `listing: hidden`, so none joins a planet. Every repository is private and unlinked. Four records already existed and were reused under their ids; five are new.

| Project | Id | Record | Category | Stage | Website | Link |
| --- | --- | --- | --- | --- | --- | --- |
| Dawai | `dawai` | existing | products | local-first messenger in early web preview; other people are local profiles; the Ecosystem workspace is simulated | dawai.fikrimarzuki.work | View demo |
| FM Orchestrator | `fmOrchestrator` | existing | tools | self-hosted service in early development; restricted operations are only rehearsed; only the landing page is public | orchestrator.fikrimarzuki.work | Visit website |
| FM OS | `fmOs` | new | central-station | early access in the browser; no server, account or sync | os.fikrimarzuki.work | Open app |
| Xcess | `xcess` | new | tools | macOS app foundation; cannot scan or clean yet | none | none |
| Hexraft | `hexraft` | existing | products | in development; not deployed | none | none |
| Gemira | `gemira` | existing | learning | music app; MIDI and microphone features not yet checked on real devices | gemira.fikrimarzuki.work | Open app |
| Yoreline | `yoreline` | new | products | family tree app with a labelled fictional sample family | yoreline.fikrimarzuki.work | Open app |
| Uvixel | `uvixel` | new | tools | raster image editor in early development | uvixel.fikrimarzuki.work | Open app |
| Siara Studio | `siara` | new | tools | macOS studio in pre-release development; no downloadable build | siara.fikrimarzuki.work | Visit website |

Every `status` is `active` with `lifecycle: in-progress`. The public stage is stated in each description. None of the nine is planning-only: each has an implementation in its repository.

## Existing records

* Dawai: a thumbnail was added; its description already matched the implementation.
* FM Orchestrator: its repository and its planned deployment (`fm-orchestrator`, `orchestrator`) were recorded. React Flow was added to its technologies and Docker removed: the compose file is an optional local database and the container image has not been built, which, as with Hearthside, is not a stack. The description now covers workflows, scheduled automations and the optional AI planner, and says that only the landing page is public.
* Hexraft: its repository was recorded. It still has no deployment, because `hexraft.fikrimarzuki.work` does not resolve. The description now covers sprints, releases, reports and the planning views.
* Gemira: "not deployed yet" was removed because the site is live. The description now says which device features have not been checked on real devices.

## What was verified

* Each repository's remote head matched its local checkout, and GitHub answered only to the owner for all nine.
* Features and technologies were read from the source at each pushed revision. A technology is listed only when it is declared by a shipped package and used in shipped code.
* Uncommitted work in a project's working tree is not described as available. Xcess's read-only scanning engine is described only as being in development.
* Websites: see the [verification record](website-links.md#verification-record-2026-12-11-ec-w11). `yoreline.fikrimarzuki.work/sw.js` returned 404, so Yoreline claims neither offline use nor PWA.

## Thumbnails

All are 1280×720 WebP under 50 KB. None was composed or generated for this page.

| Project | Source | Bytes | SHA-256 (prefix) |
| --- | --- | ---: | --- |
| `dawai` | Live app with its fictional sample workspace, a group chat open | 44,618 | `24fe99ae0a2122e6` |
| `fmOrchestrator` | Live landing page | 36,024 | `879f6cb9493f9c63` |
| `fmOs` | Live app (public edition) with Projects open; shows public projects only | 39,720 | `8926ebe430647054` |
| `xcess` | The app's own committed capture of its Overview, fitted with light side margins | 18,064 | `7f52c0f0549dcb1c` |
| `hexraft` | Local build of the pushed revision, sample workspace board | 36,158 | `5ffa020be42cdca1` |
| `gemira` | Live app, guitar fretboard | 27,098 | `ed240bdd9dc9ddc7` |
| `yoreline` | Live app with its labelled fictional sample family | 48,872 | `d596656f44f7e377` |
| `uvixel` | Live editor: a new document with brush strokes and a second layer | 25,042 | `c04595df77ed237a` |
| `siara` | Live website Features page with its status counts; the app has no published screenshot | 32,852 | `04a2f747bcaceeb1` |

## Evidence

Eligibility decisions and grants were produced with `scripts/review-showcase-eligibility.mjs` and `scripts/review-showcase.mjs`, using Gateway's own catalog presentation and artwork digests. Before writing, that pipeline reproduced every existing grant. Each of the nine was appended once to `showcases`, `showcaseEligibility` and `showcasePublication`; nothing else in those manifests changed. Technology approvals were produced with `scripts/review-showcase-technologies.mjs` and select each record's full list.

Totals: 95 projects (33 public), 99 A–Z memberships and grants, 61 eligibility decisions, 61 technology approvals, 84 website links.

## Test repair

The published revision `a646d7d` failed eight tests. Its project count and repository pins had not been updated when FM Orchestrator, Hexraft and Gemira were registered. They now state the current counts and keep their history in comments. The historical hash pins were not changed: `test/helpers/republished-evidence.mjs` removes exactly the nine EC-W11 entries before comparing, so they still prove that earlier manifests are reproduced byte for byte. `test/ec-w11-expansion.test.mjs` covers this release.

## Publication order

1. Review, commit and push this repository. Confirm that CI passes on that revision.
2. In Gateway, refresh the pinned snapshot against that exact published revision, check it, run the targeted tests, then commit and push.

Gateway's policy change (nine ids in `lib/portfolio-policy.mjs`) and this revision belong together. A Gateway build that reads this registry with the previous policy fails closed: the nine A–Z grants find no catalog presentation. Its previous deployment stays live.
