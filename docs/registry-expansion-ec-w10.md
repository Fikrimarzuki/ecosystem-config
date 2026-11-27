# Registry expansion EC-W10 (2026-12-01)

[Documentation index](README.md)

The owner approved seven implemented or in-development projects for public discoverability in Gateway Projects and the A–Z Showcase. All seven are `listing: hidden`, so none joins a planet. No repository is linked, and no technologies are shown for them on the website. The game was first entered under a mistaken working title; its identity was corrected to `ageOfMages` before anything was published, with no alias.

| Project | Category | Stage | Website | Link label |
| --- | --- | --- | --- | --- |
| FMCode | tools | in progress: agent workspace on a test provider; no live AI provider yet | none | none |
| Qwikpad | platforms | in progress: three local-network party games; physical phones and TVs untested | none | none |
| Wargamaya | games | in progress: prototype; desktop tested; no physical-device validation | none | none |
| Interaya CRM | platforms | local-first showcase with simulated email and customer replies | interaya.fikrimarzuki.work | View demo |
| Jejakara | tools | in progress: no routing; online tiles unavailable on the public site | jejakara.fikrimarzuki.work | Visit website |
| Vibecade | games | 40 browser games | vibecade.fikrimarzuki.work | Open app |
| Age of Mages | games | in development; collaborative; no public release | none | none |

Every `status` is `active`. `lifecycle: in-progress` is recorded where shown; it is source metadata and does not change what a standard project grant publishes. The public stage is stated in each description.

## Age of Mages

The game is made together with a friend, and the public description says so without naming anyone. The record has no repository, deployment or link. The owner approved one representative screenshot: the Windcrest map, taken from the current build with the player character, no menus and no development labels. Windcrest is currently reached through a test portal.

The owner's approval covers this screenshot. It does not establish the collaborator's agreement or the licence position of every asset in the frame (RPG Maker MV default tiles and derivatives of them, project map sheets, character sprite and minimap plugin overlay).

## Planned repositories

The owner intends to create these on GitHub under the registry `username` (`Fikrimarzuki`). None existed on 2026-12-01.

| Project | Intended repository name | Intended visibility | State |
| --- | --- | --- | --- |
| `fmCode` | `app-fmcode` | private | planned |
| `wargamaya` | `game-wargamaya` | private | planned |
| `qwikpad` | `web-qwikpad` | private | planned |

The project schema has no planned-repository field: `repository` states that a repository exists. So these records omit `repository` and `repositoryVisibility`, and the names are recorded only here. The website knows the three ids as planned (`site/scripts/projection.mjs`) and shows "Repository planned" without a name or link. When a repository is created, add `repository` and `repositoryVisibility` to the record and remove the id from that list. A repository is separate from a deployment: none of the three has a registered website.

## Other changes

* Qwikpad: the pending record was kept. Its public description was rewritten, and its `repository` fields were removed because that repository does not exist yet.
* Website: the repository line now distinguishes View source, Private repository, Repository planned and Repository not listed.
* Vynote: the description now mentions transcript editing, highlights, export and meeting history. Only its presentation fingerprint was re-approved.
* Kenali Academy: the thumbnail was recaptured, because the old one said that no lesson could be played. Only its presentation fingerprint was re-approved.

## Repository metadata (EC-W10.2)

Eight existing records gained the repository that already existed for them. Each local checkout's `origin` and remote head matched, GitHub reported `ecosystem-skills` as public, and the other seven answered only to the owner.

| Project | Repository | Visibility |
| --- | --- | --- |
| `ecosystemSkills` | `ecosystem-skills` | public |
| `keranjoo` | `web-keranjoo` | private |
| `linstem` | `web-linstem` | private |
| `quibiq` | `web-quibiq` | private |
| `urusaha` | `web-urusaha` | private |
| `xyz` | `web-xyz` | private |
| `yourSpace` | `web-yourspace` | private |
| `yunivisi` | `web-yunivisi` | private |

Only the Ecosystem Skills grant was re-issued, because a public repository is a bound source fact and adds a View source link. No eligibility decision changed. Four records have no repository on purpose: the three planned ones and Age of Mages. Totals: 81 records with a repository (7 public, 74 private), 4 without.

As everywhere in this registry, private repository names are present in the public JSON; they are not links.

## Thumbnails

All are 1280×720 WebP under 150 KB, taken from the running application or from capture files in the project's own repository. None was composed or generated for this page.

| Project | Source | Bytes | SHA-256 (prefix) |
| --- | --- | ---: | --- |
| `fmCode` | Native capture of the Hybrid workflow with the scripted test provider, fitted with dark side margins | 38,228 | `30d4ff896a9fa1e3` |
| `qwikpad` | Local console game shelf, cropped from 1440×900; shows no room code or address | 64,282 | `f27c23836825c2d2` |
| `wargamaya` | Prototype engine capture, with its "not final art or gameplay" banner | 57,080 | `b4e3eecda491065f` |
| `interaya` | `interaya.fikrimarzuki.work` demo home (fictional company and people) | 73,462 | `4de4c09dc310d761` |
| `jejakara` | Local build of the map screen, with OpenStreetMap and Protomaps attribution visible; no saved places or location | 142,250 | `dfff5ea0a8b1b608` |
| `vibecade` | `vibecade.fikrimarzuki.work` game library | 102,790 | `ccbe6ee06ce3867a` |
| `kenali` | `kenali.fikrimarzuki.work` home | 38,946 | `f33cde99c38c9e08` |
| `ageOfMages` | Current game build, Windcrest map; saves stayed in a throwaway browser | 137,816 | `4f9f73bf65ddae64` |

## Evidence

Eligibility decisions and grants were produced with `scripts/review-showcase-eligibility.mjs` and `scripts/review-showcase.mjs`, using Gateway's own catalog presentation and artwork digests. Before writing, that pipeline reproduced every existing project grant except the two intended changes (Vynote and Kenali Academy). Source fingerprints of existing records did not change.

Totals: 85 projects, 89 A–Z memberships and grants, 52 eligibility decisions. Public (planet) projects stay at 32.

## Publication order

1. Review, commit and push this repository.
2. In Gateway, refresh the pinned snapshot against that exact published revision, check it, run the targeted tests, then commit and push.

Gateway's policy change and this revision belong together. A Gateway build that reads the new registry with the previous policy fails closed (Vynote and Kenali Academy evidence no longer matches), and its previous deployment stays live.
