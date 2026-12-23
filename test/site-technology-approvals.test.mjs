import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { reviewShowcaseTechnologies } from "../scripts/review-showcase-technologies.mjs";
import { projectSite } from "../site/scripts/projection.mjs";
import { approvedTechnologies, technologyFingerprint } from "../site/scripts/technology-approvals.mjs";

// EC-UX1.1: technology names the website's A–Z may show for projects that are not publicly listed.
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble();
const approvals = read("site/az-technology-approvals.json");
const consumers = read(".github/consumers.json");
const before = projectSite(config, consumers);
const after = projectSite(config, consumers, { technologyApprovals: approvals });
const entry = (site, id) => site.showcases.find(item => item.kind === "project" && item.projectId === id);

test("every committed approval is current and matches what the review helper prints", () => {
  assert.deepEqual(approvedTechnologies(config, approvals).problems, []);
  assert.deepEqual(approvals.map(item => item.id), [...new Set(approvals.map(item => item.id))].sort((a, b) => a.localeCompare(b)));
  assert.equal(approvals.length, 67); // EC-W13: +1 (qala). EC-W12: +5. EC-W11: +9. EC-UX1.6: +1 (aiLab). EC-UX1.1: 40. EC-UX1.5: +12 after each stack was verified in the project's code. WEB-02: -1, wargamaya is public and shows its stack under the public-listing rule.
  for (const approval of approvals) {
    assert.deepEqual(reviewShowcaseTechnologies(config, { id: approval.id, technologies: approval.technologies }), approval, approval.id);
    assert.equal(config.projects[approval.id].listing, "hidden", approval.id);
  }
  // EC-UX1.5: Orynth's "Godot" had come from a teaser; its repository holds a Godot 4 project with GDScript, which is what it publishes.
  assert.deepEqual(config.projects.orynth.technologies, ["Godot", "GDScript"]);
  assert.deepEqual(approvals.find(item => item.id === "orynth").technologies, ["Godot", "GDScript"]);
});

test("the registry and its grants are untouched: consumers that validate its schema see nothing new", () => {
  const registry = read("dist/ecosystem.json"), schema = read("schema/ecosystem.schema.json");
  assert.deepEqual(Object.keys(registry).filter(key => !Object.hasOwn(schema.properties, key)), []);
  for (const grant of registry.showcasePublication.filter(item => item.kind === "project")) assert.equal(grant.technologies, undefined, grant.id);
  // Why the approval lives outside the registry: its project grant has no technology field.
  const extended = structuredClone(config);
  extended.showcasePublication.find(item => item.kind === "project" && item.id === "interaya").technologies = ["React"];
  assert.equal(validateConfig(extended).ok, false);
});

test("approved names reach that project's A–Z entry only, and nothing is published without an approval", () => {
  const approved = new Map(approvals.map(item => [item.id, item.technologies]));
  for (const item of before.showcases.filter(item => item.kind === "project")) assert.equal(item.technologies, undefined, item.projectId);
  for (const item of after.showcases.filter(item => item.kind === "project")) {
    assert.deepEqual(item.technologies, approved.has(item.projectId) ? config.projects[item.projectId].technologies.filter(name => approved.get(item.projectId).includes(name)) : undefined, item.projectId);
  }
  // Registry cards, details, Blueprint and JSON viewer read project records, which are exactly as before.
  assert.deepEqual(after.projects, before.projects);
  assert.deepEqual(after.showcases.filter(item => item.kind !== "project"), before.showcases.filter(item => item.kind !== "project"));
  const text = JSON.stringify(after.showcases);
  for (const project of Object.values(config.projects)) if (project.repositoryVisibility === "private") assert(!text.includes(`"${project.repository}"`), project.repository);
});

test("drift or tampering publishes nothing for that project", () => {
  const id = "interaya";
  const cases = {
    renamed: (c) => { c.projects[id].name += " 2"; },
    "listing changed": (c) => { c.projects[id].listing = "public"; },
    "approved name left the record": (c) => { c.projects[id].technologies = c.projects[id].technologies.slice(1); },
    "name added to the approval": (c, a) => { a.technologies.push("Go"); },
    "name removed from the approval": (c, a) => { a.technologies.pop(); },
    "fingerprint edited": (c, a) => { a.fingerprint = `sha256:${"0".repeat(64)}`; },
    "A–Z grant revoked": (c) => { c.showcasePublication = c.showcasePublication.filter(item => item.id !== id); },
    "A–Z membership removed": (c) => { c.showcases = c.showcases.filter(item => item.id !== id); },
    "another surface": (c, a) => { a.surface = "universe"; },
    "extra field": (c, a) => { a.note = "x"; },
    "empty list": (c, a) => { a.technologies = []; a.fingerprint = technologyFingerprint(c, a); },
  };
  for (const [label, mutate] of Object.entries(cases)) {
    const changed = structuredClone(config), approval = structuredClone(approvals.find(item => item.id === id));
    mutate(changed, approval);
    const result = approvedTechnologies(changed, [approval]);
    assert.equal(result.published.has(id), false, label);
    assert.equal(result.problems.length, 1, label);
  }
  const duplicate = approvals.find(item => item.id === id);
  assert.equal(approvedTechnologies(config, [duplicate, duplicate]).published.has(id), false, "duplicate");
});

test("a technology added to a record later stays unpublished until it is reviewed", () => {
  const changed = structuredClone(config);
  changed.projects.interaya.technologies.push("Rust");
  const result = approvedTechnologies(changed, approvals);
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.published.get("interaya"), config.projects.interaya.technologies);
});

test("the review helper refuses what it must not approve", () => {
  for (const [candidate, reason] of [
    [{ id: "playdeck", technologies: ["React"] }, /already shows/],
    [{ id: "interaya", technologies: ["Go"] }, /not in the project record/],
    [{ id: "nope", technologies: ["React"] }, /unknown project/],
    [{ id: "interaya", technologies: [] }, /non-empty/],
  ]) assert.throws(() => reviewShowcaseTechnologies(config, candidate), reason);
  assert.deepEqual(entry(after, "orynth").technologies, ["Godot", "GDScript"]);
});
