# Hexraft registration (2026-12-10)

[Documentation index](README.md)

Hexraft is an adaptive, local-first project and work manager in the FM Work ecosystem. Its first milestone (M0/M1: the web
app, landing page and PWA) was built locally on 2026-12-10. It is registered as `hexraft`:

| Field | Value | Why |
| --- | --- | --- |
| `status` | `active` | Under active development. |
| `lifecycle` | `in-progress` | Not released. |
| `listing` | `hidden` | Not launched; it must not join a Gateway planet or the Projects catalog yet. |
| `destination` | `products` | A standalone personal productivity product, like `xpenz` and `ecosystemIdeas`. |
| `repository` | omitted | `repository` states that a GitHub repository exists. None did on 2026-12-10. |
| `deployments` | omitted | Not deployed. The schema says to omit `deployments` for a project that is not deployed. |

No publication grant, showcase membership, website-link decision or thumbnail was added. The record changes no Gateway
output while it stays hidden.

## Planned repository and deployment

| Item | Planned value | State |
| --- | --- | --- |
| Repository | `web-hexraft`, private | planned; add `repository` and `repositoryVisibility` once it exists on GitHub |
| Deployment | `deployments.main = { "name": "hexraft", "subdomain": "hexraft" }` → `https://hexraft.fikrimarzuki.work` | planned; add only when the site answers at that address |

## Consumer

`web-hexraft` is a build-time link consumer (see [Consumer integration](consumers/README.md#known-consumers)). Its Support
link is `https://support.fikrimarzuki.work/?project=hexraft` once this record is on `main`. Support only preselects public,
active projects, so while Hexraft is hidden the parameter is accepted but no project is preselected.

## Update (EC-W11, 2026-12-11)

The `web-hexraft` repository now exists (private) and is recorded. Hexraft is still not deployed: `hexraft.fikrimarzuki.work` does not resolve, so `deployments` stays omitted. Hexraft joined Gateway Projects and A–Z in [EC-W11](registry-expansion-ec-w11.md).
