// Public projection of the canonical registry for the Ecosystem Config website.
// Pure and side-effect free so it can be unit-tested (test/site-projection.test.mjs).
//
// Privacy rules (the website is a consumer like any other; it owns its presentation):
// * A project is described only when it is `listing: public`, or when the owner approved it for
//   public discoverability through an A–Z project grant (config/showcase-publication.json).
//   Every other record contributes to counts only.
// * Repository names are never emitted. A repository link is emitted only for `repositoryVisibility: public`.
// * Each described project carries only a repository state (see `repositoryState`), never a planned name or URL.
// * Project records carry technologies for `listing: public` projects only. An A–Z entry of any other project carries
//   exactly the names approved for it in site/az-technology-approvals.json (see technology-approvals.mjs), and nowhere else.
// * Website links come from registered deployments, except where config/website-links.json withholds them. The same
//   file names each link's action (open app, view demo or visit website).
// * Consumers are named by their registry project, never by repository.
// * The A–Z Showcase lists only entries with BOTH a membership and a publication grant. For concept and Career-derived
//   entries it emits exactly the granted fields; Career-derived entries (assessment, work, engagement) share one generic
//   "case" type and an opaque handle, so no employer, record kind, classification or canonical id is published.
// * A text grant never publishes an image. A case study shows one only when the owner approved that exact file
//   (approvedCaseArtwork below); it is served under the opaque handle, never under its registry path.

/** Owner link decisions from the registry (config/website-links.json), shared with every consumer. Fails closed:
 * a registry without the list is an error, never an instruction to link everything.
 * @returns {Map<string, "app" | "demo" | "website" | "withheld">} */
export function websiteDecisions(config) {
  if (!Array.isArray(config.websiteLinks)) throw new Error("Registry has no websiteLinks decisions");
  return new Map(config.websiteLinks.map(entry => [entry.id, entry.action]));
}

/** Projects whose repository the owner intends to create but which does not exist yet (EC-W10.1). The schema has no
 * planned-repository field, so this is website presentation only: ids, never names or URLs. Once a record gains a
 * `repository`, the record wins; remove the id here. */
export const plannedRepositoryIds = new Set(["fmCode", "qwikpad"]);

/** What can truthfully be said about a project's source. A record without a repository is never called private.
 * @returns {"public" | "private" | "planned" | "unlisted"} */
export function repositoryState(id, project) {
  if (project.repository) return project.repositoryVisibility === "public" ? "public" : "private";
  return plannedRepositoryIds.has(id) ? "planned" : "unlisted";
}

/** Display order of canonical destinations. Labels are localized in the app. */
export const categoryOrder = Object.freeze([
  "games", "learning", "tools", "products", "platforms", "career", "labs", "central-station", "sun", "moon",
]);

import { createHash } from "node:crypto";
import { approvedTechnologies } from "./technology-approvals.mjs";

const showcaseKey = entry => JSON.stringify([entry.kind, entry.kind === "work" ? entry.employerId : null, entry.id]);
export const showcaseHandle = entry => createHash("sha256").update(showcaseKey(entry)).digest("hex").slice(0, 12);

/** Owner image approvals for Career-derived entries (2026-11-28), bound to the SHA-256 of the approved file.
 * A replaced image, or one added to another record, stays unpublished until it is approved here. */
export const approvedCaseArtwork = new Map([
  [{ kind: "assessment", id: "aiSessionManager" }, "3ecd1c17e0035c33ef26209afac807f8176567baa22cb697e7cb5a6568afc1bf"],
  [{ kind: "work", employerId: "pixelHouseStudio", id: "managix-page-builder" }, "d886835b984390bb51f6bf87615a699581db9ba0d6b314577ce2a1d7c8fc0fee"],
  [{ kind: "engagement", id: "automotiveInventorySystem" }, "5515b0527693c1dcbb16e921296a44286d6d3815ac9d0678de84117a4c4a37da"],
].map(([source, sha256]) => [showcaseKey(source), sha256]));

function careerRecord(config, entry) {
  const career = config.career ?? {};
  if (entry.kind === "assessment") return (career.assessments ?? []).find(record => record.id === entry.id);
  if (entry.kind === "engagement") return (career.freelance ?? []).find(record => record.id === entry.id);
  if (entry.kind === "work") return (career.experience ?? []).find(record => record.id === entry.employerId)?.work?.find(record => record.id === entry.id);
  return undefined;
}

/** Image files to copy for the A–Z page: registry path, approved digest and the public handle. */
export function caseArtworkSources(config) {
  return (config.showcases ?? []).flatMap(member => {
    const sha256 = approvedCaseArtwork.get(showcaseKey(member));
    const path = sha256 ? careerRecord(config, member)?.assets?.thumbnail : undefined;
    return typeof path === "string" && path.endsWith(".webp") ? [{ handle: showcaseHandle(member), path, sha256 }] : [];
  });
}

/** Authorized A–Z entries: membership AND grant. Granted fields only, plus separately approved artwork. */
export function projectShowcases(config, describedIds, artwork = new Set(caseArtworkSources(config).map(source => source.handle)), technologies = new Map()) {
  const grants = new Map((config.showcasePublication ?? []).map(grant => [showcaseKey(grant), grant]));
  const entries = [];
  for (const member of config.showcases ?? []) {
    const grant = grants.get(showcaseKey(member));
    if (!grant) continue;
    const handle = showcaseHandle(member);
    if (member.kind === "project") {
      if (!describedIds.has(member.id)) continue;
      entries.push({ handle, kind: "project", projectId: member.id, title: config.projects[member.id].name,
        ...(technologies.has(member.id) ? { technologies: [...technologies.get(member.id)] } : {}) });
    } else if (member.kind === "concept") {
      const record = (config.concepts ?? []).find(item => item.id === member.id);
      if (!record) continue;
      const fields = new Set(grant.fields ?? []);
      entries.push({ handle, kind: "concept", title: record.title,
        description: { ...(fields.has("description.en") ? { en: record.description.en } : {}), ...(fields.has("description.id") && record.description.id ? { id: record.description.id } : {}) },
        ...(fields.has("status") ? { status: record.status } : {}) });
    } else {
      const record = careerRecord(config, member);
      if (!record) continue;
      const fields = new Set(grant.fields ?? []);
      const title = member.kind === "engagement" && grant.publicTitle !== undefined ? grant.publicTitle : record.title;
      if (!fields.has("title")) continue;
      entries.push({ handle, kind: "case", title,
        ...(fields.has("year") && record.year !== undefined ? { year: record.year } : {}),
        description: { ...(fields.has("description.en") ? { en: record.description.en } : {}), ...(fields.has("description.id") && record.description?.id ? { id: record.description.id } : {}) },
        ...(grant.technologies?.length ? { technologies: (record.technologies ?? []).filter(value => grant.technologies.includes(value)) } : {}),
        ...(artwork.has(handle) ? { thumbnail: true } : {}) });
    }
  }
  return entries;
}

export function deploymentUrl(config, deployment) {
  if (deployment.url) return deployment.url;
  return deployment.subdomain === null ? `https://${config.domains.primary}` : `https://${deployment.subdomain}.${config.domains.primary}`;
}

/** Which registry artifact a consumer reads, taken from its documented notes. */
export function consumerArtifact(consumer) {
  // The first artifact a consumer's notes name is the one it syncs (later mentions are comparisons).
  const text = (consumer.notes ?? []).join(" ");
  const found = ["dist/ecosystem.json", "config/production.json"].map(name => [name, text.indexOf(name)]).filter(([, at]) => at >= 0);
  return found.sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
}

const localized = value => value ? { en: value.en, ...(value.id ? { id: value.id } : {}) } : undefined;

/**
 * @param {object} config assembled canonical registry (dist/ecosystem.json)
 * @param {{ consumers: object[] }} consumerRegistry .github/consumers.json
 * @param {{ thumbnails?: Set<string>, caseArtwork?: Set<string>, technologyApprovals?: object[], validation?: { ok: boolean, errors: number }, revision?: string|null, builtAt?: string, schemas?: number }} [facts]
 *   Without `technologyApprovals`, no hidden project's technologies are published.
 */
export function projectSite(config, consumerRegistry, facts = {}) {
  const granted = new Set((config.showcasePublication ?? []).filter(grant => grant.kind === "project").map(grant => grant.id));
  const byRepository = new Map();
  for (const [id, project] of Object.entries(config.projects)) if (project.repository) {
    if (!byRepository.has(project.repository)) byRepository.set(project.repository, []);
    byRepository.get(project.repository).push(id);
  }
  const consumers = [];
  let unmappedConsumers = 0;
  for (const consumer of consumerRegistry.consumers ?? []) {
    const ids = byRepository.get(consumer.repository) ?? [];
    const id = ids.find(candidate => config.projects[candidate].listing === "public" || granted.has(candidate));
    if (!id) { unmappedConsumers += 1; continue; }
    consumers.push({ projectId: id, status: consumer.status, artifact: consumerArtifact(consumer), notify: Boolean(consumer.notify) });
  }
  const consumerOf = new Map(consumers.map(consumer => [consumer.projectId, consumer]));

  const decisions = websiteDecisions(config);
  const described = Object.entries(config.projects).filter(([id, project]) => project.listing === "public" || granted.has(id));
  const describedIds = new Set(described.map(([id]) => id));
  const projects = described.map(([id, project]) => {
    const isPublic = project.listing === "public";
    const decision = decisions.get(id) ?? "website";
    const withheld = decision === "withheld";
    const website = withheld ? [] : Object.entries(project.deployments ?? {}).map(([key, deployment]) => ({
      key, url: deploymentUrl(config, deployment),
    }));
    return {
      id, name: project.name, status: project.status, category: project.destination,
      visibility: isPublic ? "public" : "showcase",
      ...(project.tagline ? { tagline: localized(project.tagline) } : {}),
      ...(project.description ? { description: localized(project.description) } : {}),
      ...(isPublic && project.technologies ? { technologies: [...project.technologies] } : {}),
      website,
      ...(website.length ? { websiteAction: decision } : {}),
      websiteWithheld: withheld && Object.keys(project.deployments ?? {}).length > 0,
      repositoryState: repositoryState(id, project),
      ...(project.repositoryVisibility === "public" ? { repositoryUrl: `https://github.com/${config.username}/${project.repository}${project.path ? `/tree/main/${project.path}` : ""}` } : {}),
      thumbnail: Boolean(project.assets?.thumbnail && (facts.thumbnails?.has(id) ?? true)),
      sharedAssets: Object.keys(project.assets ?? {}).filter(key => key !== "media").sort(),
      related: (project.related ?? []).filter(other => describedIds.has(other)),
      consumer: consumerOf.has(id) ? { artifact: consumerOf.get(id).artifact, status: consumerOf.get(id).status } : null,
      azShowcase: granted.has(id),
    };
  });

  const count = (items, key) => items.reduce((total, item) => ({ ...total, [item[key]]: (total[item[key]] ?? 0) + 1 }), {});
  const all = Object.values(config.projects);
  const career = config.career ?? {};
  const showcases = projectShowcases(config, describedIds, facts.caseArtwork, approvedTechnologies(config, facts.technologyApprovals).published);
  return {
    showcases,
    generated: {
      builtAt: facts.builtAt ?? null, revision: facts.revision ?? null, version: config.version,
      validation: facts.validation ?? null, ecosystem: config.ecosystem?.name ?? null, domain: config.domains.primary,
    },
    projects,
    categories: categoryOrder.filter(id => projects.some(project => project.category === id)),
    consumers,
    stats: {
      projects: all.length,
      listingPublic: all.filter(project => project.listing === "public").length,
      described: projects.length,
      notDescribed: all.length - projects.length,
      byStatus: count(all, "status"),
      byCategory: count(projects, "category"),
      consumers: consumers.length + unmappedConsumers,
      consumersByStatus: count(consumerRegistry.consumers ?? [], "status"),
      consumersByArtifact: count(consumers, "artifact"),
      showcases: (config.showcases ?? []).length,
      showcasesPublished: showcases.length,
      showcaseGrants: (config.showcasePublication ?? []).length,
      showcaseEligibility: (config.showcaseEligibility ?? []).length,
      deployments: all.reduce((total, project) => total + Object.keys(project.deployments ?? {}).length, 0),
      thumbnails: all.filter(project => project.assets?.thumbnail).length,
      publicRepositories: all.filter(project => project.repositoryVisibility === "public").length,
      career: Object.fromEntries(Object.entries(career).map(([key, list]) => [key, Array.isArray(list) ? list.length : 0])),
      origins: (config.origins ?? []).length,
      concepts: (config.concepts ?? []).filter(concept => concept.kind === "concept").length,
      schemas: facts.schemas ?? null,
    },
  };
}
