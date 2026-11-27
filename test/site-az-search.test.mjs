import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { projectSite } from "../site/scripts/projection.mjs";
// The website's A–Z view model and search (pure TypeScript; Node strips the types).
import { cardTechnologies, facets, fold, letterOf, matchRanges, readFilters, search, splitBrand, techKey, technologyOptions, terms, toEntry, writeSearch } from "../site/src/app/azSearch.ts";

const config = assemble();
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const approvals = read("site/az-technology-approvals.json");
const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
const projects = new Map(site.projects.map(project => [project.id, project]));
const labels = {
  text: value => value?.en ?? "",
  types: { project: "Project", concept: "Concept", case: "Case study" },
  categories: Object.fromEntries(site.categories.map(id => [id, id[0].toUpperCase() + id.slice(1)])),
  statuses: { active: "Active", paused: "Paused", completed: "Completed", archived: "Archived" },
  lifecycle: { planned: "Planned", "in-progress": "In progress" },
};
const entries = site.showcases.map(item => {
  const project = item.kind === "project" ? projects.get(item.projectId) : undefined;
  return toEntry(item, project, null, labels);
});
const none = { q: "", type: "", category: "", tech: "", status: "", sort: "" };
const find = changes => search(entries, { ...none, ...changes }, "en").results;
const titles = changes => find(changes).map(entry => entry.title);

test("one view model per authorized A–Z entry, addressed by public project id or opaque handle", () => {
  assert.equal(entries.length, site.showcases.length);
  assert.equal(new Set(entries.map(entry => entry.slug)).size, entries.length);
  for (const entry of entries) {
    if (entry.kind === "project") assert.equal(entry.slug, entry.projectId);
    else assert.match(entry.slug, /^[0-9a-f]{12}$/);
  }
});

test("nothing is shown that the public projection and grant do not carry", () => {
  for (const [index, entry] of entries.entries()) {
    const source = site.showcases[index];
    if (entry.kind === "project") {
      const project = projects.get(entry.projectId);
      // Publicly listed: the record's own. Otherwise exactly the approved names; an A–Z grant alone publishes none.
      const approved = approvals.find(item => item.id === entry.projectId)?.technologies ?? [];
      assert.deepEqual(entry.technologies, project.visibility === "public" ? project.technologies ?? [] : approved, entry.title);
      assert.deepEqual(entry.links.map(link => link.url), [...project.website.map(item => item.url), ...(project.repositoryUrl ? [project.repositoryUrl] : [])], entry.title);
    } else {
      assert.deepEqual([entry.category, entry.status === "" || entry.kind === "concept", entry.links, entry.projectId], ["", true, [], null], entry.title);
      assert.deepEqual(entry.technologies, source.technologies ?? [], entry.title);
    }
  }
  const text = JSON.stringify(entries);
  for (const project of Object.values(config.projects)) {
    if (project.repositoryVisibility === "private") assert(!text.includes(`/${project.repository}"`) && !text.includes(`"${project.repository}"`), project.repository);
  }
});

test("search folds case and accents, matches parts of words and requires every word", () => {
  assert.equal(fold("Créer ŌK"), "creer ok");
  assert.deepEqual(terms("  Offline   MAPS "), ["offline", "maps"]);
  assert(titles({ q: "maps off" }).includes("Jejakara"));
  assert.deepEqual(titles({ q: "maps zzzz" }), []);
});

test("ranking puts title matches first, then technology, then description; A–Z order stays available", () => {
  assert.equal(titles({ q: "vault" })[0], "FM Vaults");
  const ranked = titles({ q: "react" });
  assert(ranked.length >= 2);
  const alphabetical = titles({ q: "react", sort: "az" });
  assert.deepEqual([...alphabetical].sort(), [...ranked].sort());
  assert.deepEqual(alphabetical, [...alphabetical].sort((a, b) => a.replace(/^FM /, "").localeCompare(b.replace(/^FM /, ""))));
  assert.equal(titles({})[0].localeCompare(titles({})[1]) < 0, true);
});

test("highlight ranges point into the original text, merged", () => {
  assert.deepEqual(matchRanges("Créer a creation", ["cre"]), [[0, 3], [8, 11]]);
  assert.deepEqual(matchRanges("TypeScript", ["type", "pescr"]), [[0, 7]]);
  assert.deepEqual(matchRanges("Vaults", ["zz"]), []);
});

test("filters compose, and only values present in public data are offered", () => {
  const options = facets(entries);
  assert.deepEqual(options.types.map(item => item.value).sort(), [...new Set(entries.map(entry => entry.kind))].sort());
  assert.deepEqual(options.statuses.map(item => item.value).sort(), [...new Set(entries.map(entry => entry.status).filter(Boolean))].sort());
  assert.deepEqual(options.categories.map(item => item.value).sort(), [...new Set(entries.map(entry => entry.category).filter(Boolean))].sort());
  assert.equal(options.withTechnologies, entries.filter(entry => entry.technologies.length).length);
  const combined = find({ type: "project", category: "games", status: "active" });
  assert(combined.length > 0);
  for (const entry of combined) assert.deepEqual([entry.kind, entry.category, entry.status], ["project", "games", "active"]);
  assert(find({ type: "project", category: "games", status: "active", q: combined[0].title }).length >= 1);
});

test("React and React.js are one filter value; each entry keeps its approved wording", () => {
  assert.equal(techKey("React.js"), techKey("React"));
  const react = facets(entries).technologies.find(item => item.value === "react");
  assert.deepEqual([react.label, react.count], ["React", find({ tech: "react" }).length]);
  const wording = find({ tech: "react" }).flatMap(entry => entry.technologies.filter(name => techKey(name) === "react"));
  assert(wording.includes("React") && wording.includes("React.js"), wording.join());
  for (const item of technologyOptions(entries, { ...none, letter: "" }, "en").quick) assert(item.count > 1, item.label);
});

test("a card shows three technologies, the searched one first, and counts the rest", () => {
  const entry = { technologies: ["Vue", "Vite", "Pinia", "MySQL", "Redis"] };
  assert.deepEqual(cardTechnologies(entry, [], ""), { shown: ["Vue", "Vite", "Pinia"], more: 2 });
  assert.deepEqual(cardTechnologies(entry, ["mysql"], ""), { shown: ["MySQL", "Vue", "Vite"], more: 2 });
  assert.deepEqual(cardTechnologies(entry, [], "redis").shown[0], "Redis");
});

test("search, filters and the open entry live in the URL", () => {
  const address = writeSearch("?q=map&utm=x", { tech: "react", entry: "interaya", letter: null });
  assert.deepEqual(readFilters(address), { q: "map", type: "", category: "", tech: "react", status: "", letter: "", sort: "", entry: "interaya" });
  assert.equal(writeSearch(address, { q: null, tech: null, entry: null }), "?utm=x");
  assert.equal(writeSearch("?entry=a", { entry: null }), "");
});

test("no technology suggestion leads to an empty list, whatever else is filtered", () => {
  const options = facets(entries);
  const contexts = [{}, { q: "map" }, { type: "case" }, { type: "project" }, { status: "paused" }, { letter: "F" }, { q: "game", status: "active" },
    ...options.categories.map(item => ({ category: item.value })), ...options.categories.map(item => ({ category: item.value, status: "active" }))];
  let offered = 0;
  for (const context of contexts) {
    const filters = { ...none, letter: "", ...context };
    const { all, quick } = technologyOptions(entries, filters, "en");
    for (const item of [...all, ...quick]) {
      const found = search(entries, { ...filters, tech: item.value }, "en").results.filter(entry => !filters.letter || entry.letter === filters.letter);
      assert.equal(found.length, item.count, `${JSON.stringify(context)} ${item.label}`);
      assert(found.length > 0, `${JSON.stringify(context)} ${item.label}`);
      offered += 1;
    }
    assert(quick.length <= 6);
  }
  assert(offered > 100);
});

test("a chosen technology stays visible even when another filter empties it", () => {
  const { all, quick } = technologyOptions(entries, { ...none, letter: "", tech: "rust", type: "case" }, "en");
  assert.deepEqual([all[0].value, all[0].count], ["rust", 0]);
  assert(quick.some(item => item.value === "rust"));
});

test("recruiter filters follow the published data: common stacks are found, absent ones are not offered", () => {
  const technologies = facets(entries).technologies;
  for (const name of ["React", "TypeScript", "Next.js", "Node.js"]) {
    const item = technologies.find(option => option.value === techKey(name));
    assert(item && find({ tech: item.value }).length === item.count && item.count > 0, name);
  }
  // No project is built with Go, so it is not offered; .NET exists in exactly one verified project.
  assert.equal(technologies.some(option => option.value === techKey("Go")), false);
  const dotnet = technologies.find(option => option.value === techKey(".NET"));
  assert.equal(dotnet.count, 1);
  assert.equal(dotnet.label, ".NET");
  assert.equal(techKey("Vanilla JavaScript"), techKey("JavaScript"));
  assert.notEqual(techKey("React Native"), techKey("React"));
});


// EC-UX2: an exact "FM " brand is shown as a small monogram; sorting, letters and search keep using the official and simplified names.
test("the FM monogram splits only a separate FM prefix and never changes sorting, letters or search", () => {
  assert.deepEqual(splitBrand("FM Auth"), { brand: "FM", name: "Auth" });
  assert.deepEqual(splitBrand("FM OS"), { brand: "FM", name: "OS" });
  assert.deepEqual(splitBrand("FMCode"), { brand: null, name: "FMCode" });
  assert.deepEqual(splitBrand("Beacon"), { brand: null, name: "Beacon" });
  assert.deepEqual(["FM Auth", "FM Monorepo", "FM OS", "FM Tools", "FMCode"].map(letterOf), ["A", "M", "O", "T", "F"]);
  const labels = { text: value => value?.en ?? "", types: { project: "Project", concept: "Concept", case: "Case study" },
    categories: Object.fromEntries(site.categories.map(id => [id, id])), statuses: { active: "Active" }, lifecycle: {} };
  const entries = site.showcases.map(item => toEntry(item, item.kind === "project" ? site.projects.find(p => p.id === item.projectId) : undefined, null, labels));
  const none = { q: "", type: "", category: "", tech: "", status: "", sort: "" };
  const ids = q => search(entries, { ...none, q }, "en").results.map(entry => entry.projectId);
  for (const [q, id] of [["FM Auth", "fmAuth"], ["auth", "fmAuth"], ["FM Monorepo", "fmMonorepo"], ["monorepo", "fmMonorepo"], ["FM OS", "fmOs"], ["FM Tools", "tools"]]) assert(ids(q).includes(id), q);
  const order = search(entries, { ...none }, "en").results.map(entry => entry.title);
  assert(order.indexOf("FM Auth") < order.indexOf("Beacon") && order.indexOf("FM Monorepo") < order.indexOf("Momee") + 5);
  assert.equal(entries.find(entry => entry.projectId === "fmAuth").title, "FM Auth", "the official name stays on the entry");
});
