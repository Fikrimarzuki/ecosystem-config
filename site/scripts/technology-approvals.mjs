// A–Z technology approvals: which technology names this website may show for a project whose record is not publicly
// listed. A publicly listed project already shows its technologies, so it takes no approval.
//
// This is a website surface permission, like approvedCaseArtwork. It is deliberately NOT part of the assembled
// registry: the registry's A–Z project grant has no technology field, and consumers that validate the registry against a
// copy of its schema (Gateway) would reject a new one. Nothing here is generated or repaired by a build; a stale or
// invalid approval publishes nothing.
import { createHash } from "node:crypto";

const digest = value => `sha256:${createHash("sha256").update(JSON.stringify(value), "utf8").digest("hex")}`;

/** Binds the project's identity, name, listing and the exact selected names (order does not matter). */
export function technologyFingerprint(config, approval) {
  const record = config.projects[approval.id];
  return digest(["ec-az-technologies-approval-v1", "project", approval.id, "az", record?.listing ?? null, record?.name ?? null, [...(approval.technologies ?? [])].sort()]);
}

/** Why an approval cannot publish, or null. @returns {string | null} */
export function technologyApprovalProblem(config, approval) {
  const keys = Object.keys(approval ?? {}).sort().join(",");
  if (keys !== "fingerprint,id,kind,surface,technologies" || approval.kind !== "project" || approval.surface !== "az") return "not a project A–Z technology approval";
  const record = Object.hasOwn(config.projects, approval.id) ? config.projects[approval.id] : undefined;
  if (!record) return "unknown project";
  const entry = (config.showcases ?? []).some(item => item.kind === "project" && item.id === approval.id)
    && (config.showcasePublication ?? []).some(item => item.kind === "project" && item.id === approval.id);
  if (!entry) return "project has no published A–Z entry";
  if (record.listing !== "hidden") return "a publicly listed project already shows its technologies";
  const selected = approval.technologies;
  if (!Array.isArray(selected) || !selected.length || new Set(selected).size !== selected.length) return "technologies must be a non-empty list without duplicates";
  const unknown = selected.filter(name => !record.technologies?.includes(name));
  if (unknown.length) return `not in the project record: ${unknown.join(", ")}`;
  return approval.fingerprint === technologyFingerprint(config, approval) ? null : "stale fingerprint: review again";
}

/** Approved names per project, in the record's own order, plus every approval that publishes nothing and why. */
export function approvedTechnologies(config, approvals = []) {
  const published = new Map(), problems = [], seen = new Set();
  for (const approval of approvals) {
    const problem = seen.has(approval?.id) ? "duplicate approval" : technologyApprovalProblem(config, approval);
    seen.add(approval?.id);
    if (problem) { problems.push({ id: approval?.id ?? "?", problem }); published.delete(approval?.id); continue; }
    published.set(approval.id, config.projects[approval.id].technologies.filter(name => approval.technologies.includes(name)));
  }
  return { published, problems };
}
