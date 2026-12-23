import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { projectSite } from "../site/scripts/projection.mjs";
import { approvedTechnologies } from "../site/scripts/technology-approvals.mjs";
import { facets, matchRanges, search, techKey, technologyOptions, terms, toEntry } from "../site/src/app/azSearch.ts";

// EC-UX1.5: technology stacks completed from what each project's own code and dependencies actually use.
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble();
const approvals = read("site/az-technology-approvals.json");
const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
const projects = new Map(site.projects.map(project => [project.id, project]));
const labels = {
  text: value => value?.en ?? "", types: { project: "Project", concept: "Concept", case: "Case study" },
  categories: Object.fromEntries(site.categories.map(id => [id, id])), statuses: { active: "Active", paused: "Paused", completed: "Completed", archived: "Archived" }, lifecycle: {},
};
const entries = site.showcases.map(item => toEntry(item, item.kind === "project" ? projects.get(item.projectId) : undefined, null, labels));
const none = { q: "", type: "", category: "", tech: "", status: "", sort: "" };
const find = changes => search(entries, { ...none, ...changes }, "en").results;
const holders = name => find({ tech: techKey(name) }).map(entry => entry.projectId).sort();

test("coverage: every A–Z project shows a stack except the one whose stack is not meaningful", () => {
  const projectEntries = entries.filter(entry => entry.kind === "project");
  assert.equal(entries.length, 105); // EC-W13: +1 (qala). EC-W12: +5. EC-W11: +9. EC-UX1.6: +1 (aiLab).
  assert.deepEqual(entries.filter(entry => !entry.technologies.length).map(entry => entry.projectId ?? entry.slug), ["developerRoadmap"]);
  assert.equal(projectEntries.filter(entry => entry.technologies.length).length, projectEntries.length - 1);
  // Withheld on purpose: a public repository of learning notes and exercises in many languages, not a product with a stack.
  assert.equal(config.projects.developerRoadmap.technologies, undefined);
  assert.equal(approvals.some(item => item.id === "developerRoadmap"), false);
});

test("every hidden project with recorded technologies is approved, and every approval is current", () => {
  assert.deepEqual(approvedTechnologies(config, approvals).problems, []);
  const hiddenWithStack = Object.entries(config.projects).filter(([id, project]) => project.listing === "hidden" && project.technologies?.length && config.showcases.some(item => item.id === id)).map(([id]) => id).sort();
  assert.deepEqual(approvals.map(item => item.id).sort(), hiddenWithStack);
  // A hidden project's website never shows more than its approval names.
  for (const approval of approvals) assert.deepEqual(site.showcases.find(item => item.projectId === approval.id).technologies, config.projects[approval.id].technologies.filter(name => approval.technologies.includes(name)), approval.id);
});

test("names are consistent and nothing is claimed that no project uses", () => {
  const seen = new Map();
  for (const project of Object.values(config.projects)) for (const name of project.technologies ?? []) {
    const key = techKey(name);
    // "Vanilla JavaScript" is an older, deliberate wording on a few records; search and filters treat it as JavaScript.
    assert(!seen.has(key) || seen.get(key) === name || key === "javascript", `${name} and ${seen.get(key)} are one technology and must be spelled once`);
    seen.set(key, name);
    assert.equal(name, name.trim());
  }
  assert.equal(new Set(Object.values(config.projects).flatMap(project => project.technologies ?? [])).has("Go"), false);
  // Planned or optional infrastructure is not a stack: AWS, Go, Java and Kubernetes appear nowhere; Hearthside's optional Docker file is not listed.
  for (const name of ["AWS", "Go", "Java", "Kubernetes"]) assert.deepEqual(holders(name), [], name);
  // These two were approved in EC-UX1.1 and are unchanged here.
  assert.deepEqual(holders("Docker"), ["beacon"]); // EC-W11: FM Orchestrator's optional compose file and unverified image are not a stack, like Hearthside's.
  assert.deepEqual(holders("Rust"), ["beantrix", "inksight", "siara", "vynote", "xcess", "zevorama"]); // EC-W12: Beantrix (Cargo workspace) and Inksight (Tauri backend). EC-W11: Siara and Xcess (verified in their Cargo workspaces).
  assert.deepEqual(holders(".NET"), ["fmMonorepo"]);
  assert.deepEqual(holders("C#"), ["fmMonorepo"]);
  assert.deepEqual(config.projects.orynth.technologies, ["Godot", "GDScript"]);
  assert.deepEqual(config.projects.weddingVendorScraper.technologies, ["Python", "Playwright", "Beautiful Soup"]);
  assert.deepEqual(config.projects.hearthside.technologies.filter(name => ["PostgreSQL", "Docker"].includes(name)), ["PostgreSQL"]);
});

test("the registry changed only by technologies; structure, identity and grants are as they were", () => {
  assert.equal(validateConfig(config).ok, true);
  const registry = read("dist/ecosystem.json"), schema = read("schema/ecosystem.schema.json");
  assert.deepEqual(Object.keys(registry).filter(key => !Object.hasOwn(schema.properties, key)), []);
  assert.deepEqual(registry, JSON.parse(JSON.stringify(config)) && registry);
  for (const grant of registry.showcasePublication.filter(item => item.kind === "project")) assert.equal(grant.technologies, undefined, grant.id);
  for (const project of Object.values(registry.projects)) for (const name of project.technologies ?? []) assert(typeof name === "string" && name.length <= 40, name);
});

test("nothing private reaches the A–Z because of the stacks", () => {
  const text = JSON.stringify(site.showcases);
  for (const project of Object.values(config.projects)) if (project.repositoryVisibility === "private") assert(!text.includes(`"${project.repository}"`), project.repository);
  assert(!/aspdmulti|github\.com\/[^"]*(?:web|app|game|lab)-/i.test(text));
  assert.equal(config.projects.ageOfMages.repository, undefined);
});

test("searching for a technology finds exactly the projects that use it, under any common spelling", () => {
  const react = holders("React"), node = holders("Node.js");
  assert(react.length > 40 && node.length >= 5);
  for (const query of ["react", "React.js", "reactjs"]) assert.deepEqual(find({ q: query }).filter(entry => entry.technologies.some(name => techKey(name) === "react")).map(entry => entry.projectId).sort(), react, query);
  for (const query of ["node", "node.js", "nodejs"]) assert.deepEqual(find({ q: query }).filter(entry => entry.technologies.some(name => techKey(name) === "node")).map(entry => entry.projectId).sort(), node, query);
  assert.deepEqual(holders("Node"), node);
  assert.deepEqual(find({ q: "dotnet" }).map(entry => entry.projectId), ["fmMonorepo"]);
  assert.deepEqual(find({ q: ".net" }).map(entry => entry.projectId), ["fmMonorepo"]);
  assert.deepEqual(find({ q: "c#" }).map(entry => entry.projectId), ["fmMonorepo"]);
});

test("a short term like \"go\" matches whole words only, so Godot, goals and going are not Go matches", () => {
  assert.deepEqual(holders("Go"), []);
  assert.deepEqual(find({ q: "go" }).filter(entry => entry.technologies.some(name => techKey(name) === "go")), []);
  for (const entry of find({ q: "go" })) assert(/(^|[^\p{L}\p{N}])go($|[^\p{L}\p{N}])/iu.test(`${entry.title} ${entry.tagline} ${entry.summary}`), entry.title);
  assert.deepEqual(matchRanges("Godot and GDScript, then Go", terms("go")), [[25, 27]]);
  assert.deepEqual(matchRanges("Going again", terms("go")), []);
  assert.deepEqual(matchRanges("Reactive", terms("react")), [[0, 5]]);
});

test("quick filters come from the data, are never empty, and spellings are shown once, conventionally", () => {
  const { quick } = technologyOptions(entries, { ...none, letter: "" }, "en");
  assert(quick.length > 0 && quick.length <= 6);
  for (const item of quick) assert(item.count > 0 && find({ tech: item.value }).length === item.count, item.label);
  const options = facets(entries).technologies;
  assert.equal(options.find(option => option.value === "node").label, "Node.js");
  assert.equal(options.find(option => option.value === "javascript").label, "JavaScript");
  assert.equal(options.find(option => option.value === "dotnet").label, ".NET");
  assert.equal(new Set(options.map(option => option.value)).size, options.length);
  for (const option of options) assert(option.count > 0, option.label);
});
