# FM Orchestrator registration (2026-12-10)

[Documentation index](README.md)

FM Orchestrator coordinates work across the FM Work ecosystem: plans from requests with project mentions, typed
relationship impact, execution routing to enrolled FM Runner machines, scoped owner approvals and an audit trail. Its
first milestones (M0–M5: server, runner, dashboard, SDK and landing page) were built locally on 2026-12-10 in
`tool-fm-orchestrator`. It is registered as `fmOrchestrator`:

| Field | Value | Why |
| --- | --- | --- |
| `status` | `active` | Under active development. |
| `lifecycle` | `in-progress` | Not released. |
| `listing` | `hidden` | Not launched; it must not join a Gateway planet or the Projects catalog yet. |
| `destination` | `tools` | Developer and ecosystem infrastructure, like `beacon`, `fmCode` and `urchinRelay`. |
| `repository` | omitted | `repository` states that a GitHub repository exists. On 2026-12-10 `github.com/Fikrimarzuki/tool-fm-orchestrator` returned 404 and the local folder was not yet a Git repository. |
| `deployments` | omitted | Not deployed; `orchestrator.fikrimarzuki.work` did not resolve on 2026-12-10. |
| `related` | omitted | The registry keeps `related` minimal and untyped. FM Orchestrator keeps its typed relationships (consumes data from, integrates with, …) in its own private overlay, so nothing is duplicated here. |

No publication grant, showcase membership, website-link decision, thumbnail or consumer entry was added. The record
changes no Gateway or Support output while it stays hidden.

## Planned repository and deployment

| Item | Planned value | State |
| --- | --- | --- |
| Repository | `tool-fm-orchestrator`, private | planned; add `repository` and `repositoryVisibility` once it exists on GitHub |
| Deployment | `deployments.main = { "name": "fm-orchestrator", "subdomain": "orchestrator" }` → `https://orchestrator.fikrimarzuki.work` | planned; only the public landing page (`apps/web`) is deployed there. The dashboard and API are private and are never registered |

## Consumer (pending)

The landing page (`apps/web`) is a build-time link consumer: it syncs `dist/ecosystem.json` from GitHub, reads the
public active Support and Gateway main deployments, and its own record when present. A `.github/consumers.json` entry
is deferred until the repository exists, because the website projection maps consumers to registered repositories.

The Orchestrator server additionally imports the registry at run time (read-only, with revision tracking). It never
writes to this repository.

## Test pins (not changed in this registration)

The working tree also holds a separate, uncommitted Hexraft registration, so the pinned totals depend on what is
committed together. With both records present, these pins move (verified in a scratch copy on 2026-12-10: 958/959
pass; the remaining failure is the Hexraft consumer entry, which has no repository yet):

* `Object.keys(production.projects).length`: 87 → 89 in `concepts`, `contract` (two places), `metadata-alignment`,
  `origins` and `registry-refresh-2026-11` tests (88 with only one of the two records).
* `ec-w10-expansion.test.mjs` projects without a repository: add `fmOrchestrator` (and `hexraft`).

## Update (EC-W11, 2026-12-11)

The `tool-fm-orchestrator` repository now exists (private) and is recorded. The planned deployment is recorded too, because the landing page answers at `orchestrator.fikrimarzuki.work`; the dashboard and API remain private and undeployed. The test pins listed above were updated, and FM Orchestrator joined Gateway Projects and A–Z, in [EC-W11](registry-expansion-ec-w11.md). A `.github/consumers.json` entry is still not added.
