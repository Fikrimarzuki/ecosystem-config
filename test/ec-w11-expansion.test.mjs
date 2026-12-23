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
import { ecW11Added } from "./helpers/republished-evidence.mjs";

// EC-W11 (2026-12-11): nine FM Work projects in Gateway Projects and A–Z. All hidden (no planet). Four records already existed
// (dawai, fmOrchestrator, hexraft, gemira) and were reused under their ids; five are new (fmOs, xcess, yoreline, uvixel, siara).
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble(), approvals = read("site/az-technology-approvals.json");
const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
const sha = path => createHash("sha256").update(readFileSync(new URL(`../${path}`, import.meta.url))).digest("hex");

// id: [name, destination, repository, subdomain or null, link action or null, thumbnail SHA-256]
const expected = {
  dawai: ["Dawai", "products", "app-dawai", "dawai", "demo", "24fe99ae0a2122e66a3fb5377e3171ed5dd64f5fc0112b3f87315c6ba7cd4831"],
  fmOrchestrator: ["FM Orchestrator", "tools", "tool-fm-orchestrator", "orchestrator", "website", "879f6cb9493f9c6396a0ed517bff9ed3c51d5c1a2359b9fe9bedbe19af85ff57"],
  fmOs: ["FM OS", "central-station", "app-fm-os", "os", "app", "8926ebe430647054f607063042a30bbf25467b49f9237d709d2a77b11c74aa77"],
  xcess: ["Xcess", "tools", "app-xcess", null, null, "75cd36ca04dd99cd3b14baf0dd4087720213a99a612a289e84f0de1910cbff14"],
  hexraft: ["Hexraft", "products", "web-hexraft", null, null, "5ffa020be42cdca1b23cff9c89f3481fe44dd960bb54856f37afb8b4cd63b4e8"],
  gemira: ["Gemira", "learning", "web-gemira", "gemira", "app", "ed240bdd9dc9ddc702618949ee365586a504197f647f533fcd67e638fd690760"],
  yoreline: ["Yoreline", "products", "web-yoreline", "yoreline", "app", "d596656f44f7e377acf67d46092ed31938a12bf009f9fbd43751e80a49bf8811"],
  uvixel: ["Uvixel", "tools", "app-uvixel", "uvixel", "app", "c04595df77ed237adb930aa197ae499977cfc00246bd86df9bdc0ab5c081f849"],
  siara: ["Siara Studio", "tools", "app-siara", "siara", "website", "04a2f747bcaceeb1a4d31ffb9e1efd361b6ced85b1ba3655bca2e33c8771878b"],
};

test("each project is registered once, hidden, active and in progress, with its private repository", () => {
  assert.equal(validateConfig(config).ok, true);
  assert.deepEqual(Object.keys(expected), [...ecW11Added]);
  for (const [id, [name, destination, repository, subdomain]] of Object.entries(expected)) {
    const project = config.projects[id];
    assert.deepEqual([project.name, project.destination, project.status, project.lifecycle, project.listing, project.repository, project.repositoryVisibility],
      [name, destination, "active", "in-progress", "hidden", repository, "private"], id);
    for (const [key, value] of [["name", name], ["repository", repository]]) {
      assert.equal(Object.values(config.projects).filter(other => other[key] === value).length, 1, `${id}: one ${key}`);
    }
    if (subdomain) assert.equal(Object.values(config.projects).filter(other => other.deployments?.main?.subdomain === subdomain).length, 1, `${id}: one subdomain`);
    assert.equal(config.concepts.some(concept => concept.id === id || concept.title === name), false, id);
  }
  // Xcess and Hexraft have no verified public site, so no deployment is recorded.
  for (const id of ["xcess", "hexraft"]) assert.equal(config.projects[id].deployments, undefined, id);
});

test("links only for the seven sites verified live; none for Xcess or Hexraft", () => {
  for (const [id, [, , , subdomain, action]] of Object.entries(expected)) {
    const decisions = config.websiteLinks.filter(entry => entry.id === id).map(entry => entry.action);
    assert.deepEqual(decisions, action ? [action] : [], id);
    assert.deepEqual(config.projects[id].deployments?.main?.subdomain ?? null, subdomain, id);
  }
});

test("the public copy claims nothing that was not verified", () => {
  const text = id => JSON.stringify([config.projects[id].description, config.projects[id].tags, config.projects[id].technologies]);
  assert.match(config.projects.xcess.description.en, /It cannot clean anything/); // EC-W13: Smart Scan is committed; the record no longer says it cannot scan
  assert.match(config.projects.xcess.description.en, /cleanup[^.]*is not built/);
  assert.match(config.projects.siara.description.en, /no downloadable build yet/);
  assert.match(config.projects.fmOrchestrator.description.en, /only rehearsed/);
  assert.match(config.projects.fmOrchestrator.description.en, /service itself is not deployed/);
  assert.match(config.projects.fmOs.description.en, /no FM OS server, account or sync/); assert.match(config.projects.fmOs.description.en, /mobile apps are only planned/);
  assert.match(config.projects.dawai.description.en, /not delivered to other people/);
  assert.match(config.projects.hexraft.description.en, /not deployed yet/);
  assert.match(config.projects.gemira.description.en, /not yet on real devices/);
  // The live yoreline.fikrimarzuki.work/sw.js returned 404 on 2026-12-11, so no offline use or PWA is claimed; Siara is a native app.
  for (const id of ["yoreline", "siara"]) assert.doesNotMatch(text(id), /offline|luring|pwa/i, id);
  assert.equal(config.projects.fmOrchestrator.technologies.includes("Docker"), false); // optional compose file; image never built
});

test("one membership, one hidden eligibility decision, one grant and one current technology approval each", () => {
  for (const id of ecW11Added) {
    for (const list of [config.showcases, config.showcaseEligibility, config.showcasePublication, approvals]) {
      assert.deepEqual(list.filter(item => item.id === id).map(item => item.kind), ["project"], id);
    }
    const decision = config.showcaseEligibility.find(item => item.id === id), grant = config.showcasePublication.find(item => item.id === id);
    assert.equal(decision.listing, "hidden", id);
    assert.equal(decision.fingerprint, showcaseEligibilityFingerprint(config, decision), id);
    assert.equal(grant.fingerprint, showcaseFingerprint(config, grant), id);
    assert.deepEqual(approvals.find(item => item.id === id).technologies, config.projects[id].technologies, id);
  }
  assert.deepEqual(approvedTechnologies(config, approvals).problems, []);
  // Appended after the 90 entries published at a646d7d; no planet member was added.
  assert.deepEqual(config.showcases.slice(90, 99).map(item => item.id), [...ecW11Added]);
  assert.equal(Object.values(config.projects).filter(project => project.listing === "public").length, 33);
});

test("thumbnails are the reviewed 1280×720 WebP captures", () => {
  for (const [id, [, , , , , digest]] of Object.entries(expected)) {
    const path = config.projects[id].assets.thumbnail;
    assert.equal(path, `assets/projects/${id}/thumbnail.webp`, id);
    const bytes = readFileSync(new URL(`../${path}`, import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12), "RIFFWEBP", id);
    assert(bytes.length < 150 * 1024, id);
    assert.equal(sha(path), digest, id);
  }
});

test("website projection: showcase only, approved stacks, live links, searchable, no repository name", () => {
  for (const [id, [name, , repository, subdomain]] of Object.entries(expected)) {
    const described = site.projects.find(item => item.id === id);
    assert.deepEqual([described.visibility, described.repositoryState, described.repositoryUrl], ["showcase", "private", undefined], id);
    assert.deepEqual(described.website, subdomain ? [{ key: "main", url: `https://${subdomain}.fikrimarzuki.work` }] : [], id);
    const cards = site.showcases.filter(item => item.projectId === id);
    assert.equal(cards.length, 1, id);
    assert.equal(cards[0].title ?? name, name, id);
    assert.deepEqual(cards[0].technologies, config.projects[id].technologies, id);
    assert(!JSON.stringify(site).includes(`"${repository}"`), `${id}: repository name`);
  }
  const labels = { text: value => value?.en ?? "", types: { project: "Project", concept: "Concept", case: "Case study" },
    categories: Object.fromEntries(site.categories.map(id => [id, id])), statuses: { active: "Active" }, lifecycle: {} };
  const entries = site.showcases.map(item => toEntry(item, item.kind === "project" ? site.projects.find(p => p.id === item.projectId) : undefined, null, labels));
  const none = { q: "", type: "", category: "", tech: "", status: "", sort: "" };
  const found = (changes, id) => search(entries, { ...none, ...changes }, "en").results.some(entry => entry.projectId === id);
  for (const [changes, id] of [[{ q: "family tree" }, "yoreline"], [{ q: "Siara" }, "siara"], [{ tech: techKey("Swift") }, "siara"], [{ tech: techKey("Rust"), category: "tools" }, "xcess"],
    [{ tech: techKey("React Flow") }, "fmOrchestrator"], [{ tech: techKey("TanStack Router") }, "hexraft"], [{ tech: techKey("Web MIDI API") }, "gemira"], [{ q: "image editor" }, "uvixel"],
    [{ category: "central-station" }, "fmOs"], [{ q: "messenger" }, "dawai"]]) {
    assert(found(changes, id), `${id}: ${JSON.stringify(changes)}`);
  }
});
