import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { showcaseEligibilityFingerprint, showcaseFingerprint } from "../scripts/showcases.mjs";
import { projectSite } from "../site/scripts/projection.mjs";
import { approvedTechnologies } from "../site/scripts/technology-approvals.mjs";
import { search, techKey, toEntry } from "../site/src/app/azSearch.ts";

// EC-UX1.6 (2026-12-03): AI Lab (lab-ai) registered for Gateway Projects and A–Z. Hidden (no planet).
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble(), approvals = read("site/az-technology-approvals.json");
const project = config.projects.aiLab;
const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
const stack = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Dexie", "IndexedDB", "KaTeX"];

test("AI Lab is registered once: identity, category, state, repository, deployment and link", () => {
  assert.equal(validateConfig(config).ok, true);
  assert.deepEqual([project.name, project.destination, project.status, project.lifecycle, project.listing, project.repository, project.repositoryVisibility],
    ["AI Lab", "labs", "active", "in-progress", "hidden", "lab-ai", "private"]);
  assert.deepEqual(project.deployments, { main: { name: "ai", subdomain: "ai" } });
  assert.deepEqual(config.websiteLinks.filter(entry => entry.id === "aiLab"), [{ id: "aiLab", action: "app" }]);
  assert.equal(Object.values(config.projects).filter(other => other.name === "AI Lab" || other.repository === "lab-ai" || other.deployments?.main?.subdomain === "ai").length, 1);
  assert.notEqual(config.projects.aiLab.name, config.career.assessments?.find?.(item => item.id === "aiSessionManager")?.title);
});

test("the public copy claims nothing unverified: no offline use on the public site, no model inference", () => {
  assert.doesNotMatch(JSON.stringify([project.description, project.tagline, project.tags, project.technologies]), /offline|luring|pwa/i);
  assert.match(project.description.en, /in active development/);
  assert.match(project.description.en, /run no AI model/);
  assert.equal(createHash("sha256").update(readFileSync(new URL(`../${project.assets.thumbnail}`, import.meta.url))).digest("hex"),
    "d5256399249d16256bdbfae43b5144b641770c9bcfc94ffe3637ceaaf1e64cd1");
});

test("one membership, one hidden eligibility decision, one grant and one current technology approval", () => {
  for (const list of [config.showcases, config.showcaseEligibility, config.showcasePublication, approvals]) {
    assert.deepEqual(list.filter(item => item.id === "aiLab").map(item => item.kind), ["project"]);
  }
  const decision = config.showcaseEligibility.find(item => item.id === "aiLab"), grant = config.showcasePublication.find(item => item.id === "aiLab");
  assert.equal(decision.fingerprint, showcaseEligibilityFingerprint(config, decision));
  assert.equal(grant.fingerprint, showcaseFingerprint(config, grant));
  assert.deepEqual(approvedTechnologies(config, approvals).problems, []);
});

test("website projection: showcase only, approved stack, live link, searchable, and no private repository", () => {
  const described = site.projects.find(item => item.id === "aiLab");
  assert.deepEqual([described.visibility, described.repositoryState, described.repositoryUrl], ["showcase", "private", undefined]);
  assert.deepEqual(described.website, [{ key: "main", url: "https://ai.fikrimarzuki.work" }]);
  const cards = site.showcases.filter(item => item.projectId === "aiLab");
  assert.equal(cards.length, 1);
  assert.deepEqual(cards[0].technologies, stack);
  assert(!JSON.stringify(site).includes("lab-ai"));
  const labels = { text: value => value?.en ?? "", types: { project: "Project", concept: "Concept", case: "Case study" },
    categories: Object.fromEntries(site.categories.map(id => [id, id])), statuses: { active: "Active" }, lifecycle: {} };
  const entries = site.showcases.map(item => toEntry(item, item.kind === "project" ? site.projects.find(p => p.id === item.projectId) : undefined, null, labels));
  const none = { q: "", type: "", category: "", tech: "", status: "", sort: "" };
  for (const changes of [{ q: "AI Lab" }, { q: "katex" }, { tech: techKey("KaTeX") }, { tech: techKey("Dexie"), category: "labs" }]) {
    assert(search(entries, { ...none, ...changes }, "en").results.some(entry => entry.projectId === "aiLab"), JSON.stringify(changes));
  }
});
