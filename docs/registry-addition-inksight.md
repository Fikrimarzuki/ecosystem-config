# Inksight registration (2026-12-12)

[Documentation index](README.md)

Inksight ("Insight in every word.") is a privacy-first, local-first writing assistant for macOS in the FM Work
ecosystem. Its foundation (M0), desktop writing workspace (M1) and landing website (W1) were built locally on
2026-12-12 and await owner review. It is registered as `inksight`:

| Field | Value | Why |
| --- | --- | --- |
| `status` | `active` | Under active development. |
| `lifecycle` | `in-progress` | Not released. |
| `listing` | `hidden` | Not launched; it must not join a Gateway planet or the Projects catalog yet. |
| `destination` | `tools` | A personal utility app, like `vynote` and `xcess`. |
| `repository` | omitted | `repository` states that a GitHub repository exists. The local `app-inksight` folder was not a Git repository on 2026-12-12 and no GitHub repository could be verified. |
| `deployments` | omitted | Not deployed; `inksight.fikrimarzuki.work` is not configured. |

The description states what the development build does and that grammar checking and on-device AI are planned,
not built. No thumbnail, publication grant, showcase membership, website-link decision or A–Z entry was added. The
record changes no Gateway output while it stays hidden.

## Planned repository and deployment

| Item | Planned value | State |
| --- | --- | --- |
| Repository | `app-inksight` (visibility to be decided by the owner) | planned; add `repository` and `repositoryVisibility` once it exists on GitHub |
| Deployment | `deployments.main = { "name": "inksight", "subdomain": "inksight" }` → `https://inksight.fikrimarzuki.work` | planned; add only when the site answers at that address |

## Consumer

`app-inksight` is a build-time link consumer (see [Consumer integration](consumers/README.md#known-consumers)). One
sync script (`packages/config/scripts/sync-ecosystem.mjs`) serves both the desktop app and the website. Its Support
link is `https://support.fikrimarzuki.work/?project=inksight` once this record is on `main`; Support only preselects
public, active projects, so while Inksight is hidden the parameter is accepted but nothing is preselected.

## Update (M1.1, 2026-12-12)

The Indonesian tagline is now "Wawasan dalam setiap kata." The record is still hidden, with no `repository` and no
`deployments`. The owner decided the GitHub repository will be private; the two fields to add once it exists
(`repository: "app-inksight"`, `repositoryVisibility: "private"`) are prepared and validated, but not applied, in
`app-inksight/docs/ecosystem-config/inksight.repository.json`.

## Update (EC-W12, 2026-12-12)

The `app-inksight` repository now exists (private) and is recorded, as the prepared patch proposed. `deployments` stays omitted: `inksight.fikrimarzuki.work` does not resolve. The record spells "Tiptap" as other records do and has a thumbnail. Inksight joined Gateway Projects and the A–Z in [EC-W12](registry-expansion-ec-w12.md).
