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
import { ecW12Added } from "./helpers/republished-evidence.mjs";

// EC-W12 (2026-12-12): five FM Work projects in Gateway Projects and A–Z. All hidden (no planet). Inksight's record already existed
// (registered after EC-W11) and was reused under its id; rekatory, xymulate, frequenora and beantrix are new. None has a website yet.
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble(), approvals = read("site/az-technology-approvals.json");
const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
const sha = path => createHash("sha256").update(readFileSync(new URL(`../${path}`, import.meta.url))).digest("hex");

// id: [name, destination, repository, thumbnail SHA-256]
const expected = {
  rekatory: ["Rekatory", "tools", "web-rekatory", "cf39967682d06bb926ba112645e77dd75f9ba696115fddf687020318fe4904e6"],
  inksight: ["Inksight", "tools", "app-inksight", "4c62e6d6b5e0b4030cfac0085996a3cf50278187bb83edf2e5719aae55509d79"],
  xymulate: ["Xymulate", "tools", "app-xymulate", "eb1ec1eaccb259360282b2aee9251209bcec7c6fd66f076a32118963841307e2"],
  frequenora: ["Frequenora", "products", "app-frequenora", "fdc43f8f6cb8c0faa786b9dd8fe75f38d18a19950a028c3bed27810c4b4b6a2f"],
  beantrix: ["Beantrix", "games", "game-beantrix", "2863b93a389161c31f3377ec894a74e475faaa716cdd5e35a3635ef200675d20"],
};

// id: [subdomain, website action] for the sites verified in EC-W12.2.
const live = { rekatory: ["rekatory", "app"], inksight: ["inksight", "website"], xymulate: ["xymulate", "demo"], frequenora: ["frequenora", "demo"] };

test("each project is registered once, hidden, active and in progress, with its private repository; EC-W12.2 deployed four of them", () => {
  assert.equal(validateConfig(config).ok, true);
  assert.deepEqual(Object.keys(expected), [...ecW12Added]);
  for (const [id, [name, destination, repository]] of Object.entries(expected)) {
    const project = config.projects[id];
    assert.deepEqual([project.name, project.destination, project.status, project.lifecycle, project.listing, project.repository, project.repositoryVisibility],
      [name, destination, "active", "in-progress", "hidden", repository, "private"], id);
    for (const [key, value] of [["name", name], ["repository", repository]]) assert.equal(Object.values(config.projects).filter(other => other[key] === value).length, 1, `${id}: one ${key}`);
    assert.equal(config.concepts.some(concept => concept.id === id || concept.title === name), false, id);
    // EC-W12.2 (2026-12-13): four sites were verified and linked; beantrix.fikrimarzuki.work did not resolve, so it has neither.
    assert.deepEqual(project.deployments, live[id] ? { main: { name: live[id][0], subdomain: live[id][0] } } : undefined, id);
    assert.deepEqual(config.websiteLinks.filter(entry => entry.id === id), live[id] ? [{ id, action: live[id][1] }] : [], id);
  }
});

test("Inksight keeps the staged Indonesian tagline; Beantrix stays separate from the other games", () => {
  assert.deepEqual(config.projects.inksight.tagline, { en: "Insight in every word.", id: "Wawasan dalam setiap kata." });
  assert.equal(config.projects.inksight.technologies.includes("Tiptap"), true);
  assert.equal(config.projects.inksight.technologies.includes("TipTap"), false);
  const games = Object.entries(config.projects).filter(([id, project]) => project.destination === "games" && ["beantrix", "wargamaya", "ageOfMages"].includes(id));
  assert.deepEqual(games.map(([id]) => id).sort(), ["ageOfMages", "beantrix", "wargamaya"]);
  assert.doesNotMatch(JSON.stringify(config.projects.beantrix), /wargamaya|age of mages|aom/i);
  assert.notEqual(config.projects.beantrix.repository, config.projects.wargamaya.repository);
});

test("the public copy claims nothing that was not verified", () => {
  const p = id => config.projects[id].description.en;
  // EC-W13: Beantrix's committed HEAD is a playable garden prototype (M0.5), so the graybox wording is gone; no person has played it yet.
  assert.match(p("beantrix"), /one playable garden prototype/);
  assert.match(p("beantrix"), /no person has played it yet/);
  assert.match(p("frequenora"), /transfer between two physical devices has not been confirmed yet/);
  assert.match(p("frequenora"), /not encrypted/);
  assert.match(p("xymulate"), /estimates, not runs/);
  assert.match(p("xymulate"), /not a complete device emulator/);
  assert.match(p("xymulate"), /no physical device has been tested/);
  assert.match(p("rekatory"), /always carry a visible "Fictional mockup" label/);
  // EC-W13: grammar checking and the optional on-device AI helper are committed, but only automated checks have run on most of it.
  assert.match(p("inksight"), /Most of this has passed only automated checks/);
  assert.match(p("inksight"), /local AI have not been run with a real model/);
  // Beantrix has no registered site (its hosted build is not linked until the owner approves it); the others no longer say "not deployed", and Inksight stays unreleased.
  assert.doesNotMatch(p("beantrix"), /not deployed/i);
  for (const id of Object.keys(live)) assert.doesNotMatch(p(id), /not deployed/i, id);
  assert.match(p("inksight"), /Not released/);
  // Frequenora has no service worker, so no offline use; Xymulate ships no WebAssembly of its own; Inksight and Beantrix are not PWAs.
  assert.doesNotMatch(JSON.stringify(config.projects.frequenora), /offline|pwa/i);
  assert.equal(config.projects.xymulate.technologies.includes("WebAssembly"), false);
  assert.equal(config.projects.inksight.technologies.includes("PWA"), false);
  // Not a music app, and no real-device claim for Frequenora.
  assert.doesNotMatch(JSON.stringify(config.projects.frequenora.tags), /music/);
});

test("one membership, one hidden eligibility decision, one grant and one current technology approval each", () => {
  for (const id of ecW12Added) {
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
  // Appended after the 99 entries of EC-W11; no planet member was added.
  assert.deepEqual(config.showcases.slice(99, 104).map(item => item.id), [...ecW12Added]);
  assert.equal(Object.values(config.projects).filter(project => project.listing === "public").length, 33);
});

test("thumbnails are the reviewed 1280×720 WebP captures", () => {
  for (const [id, [, , , digest]] of Object.entries(expected)) {
    const path = config.projects[id].assets.thumbnail;
    assert.equal(path, `assets/projects/${id}/thumbnail.webp`, id);
    const bytes = readFileSync(new URL(`../${path}`, import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12), "RIFFWEBP", id);
    assert(bytes.length < 150 * 1024, id);
    assert.equal(sha(path), digest, id);
  }
});

test("website projection: showcase only, approved stacks, verified links only, searchable, no repository name", () => {
  for (const [id, [name, , repository]] of Object.entries(expected)) {
    const described = site.projects.find(item => item.id === id);
    assert.deepEqual([described.visibility, described.repositoryState, described.repositoryUrl], ["showcase", "private", undefined], id);
    assert.deepEqual(described.website, live[id] ? [{ key: "main", url: `https://${live[id][0]}.fikrimarzuki.work` }] : [], id);
    const cards = site.showcases.filter(item => item.projectId === id);
    assert.equal(cards.length, 1, id);
    assert.deepEqual(cards[0].technologies, config.projects[id].technologies, id);
    assert(!JSON.stringify(site).includes(`"${repository}"`), `${id}: repository name`);
    assert.equal(name, config.projects[id].name);
  }
  const labels = { text: value => value?.en ?? "", types: { project: "Project", concept: "Concept", case: "Case study" },
    categories: Object.fromEntries(site.categories.map(id => [id, id])), statuses: { active: "Active" }, lifecycle: {} };
  const entries = site.showcases.map(item => toEntry(item, item.kind === "project" ? site.projects.find(p => p.id === item.projectId) : undefined, null, labels));
  const none = { q: "", type: "", category: "", tech: "", status: "", sort: "" };
  const found = (changes, id) => search(entries, { ...none, ...changes }, "en").results.some(entry => entry.projectId === id);
  for (const [changes, id] of [[{ q: "synthetic data" }, "rekatory"], [{ tech: techKey("SvelteKit") }, "rekatory"], [{ tech: techKey("Tiptap") }, "inksight"], [{ q: "writing assistant" }, "inksight"],
    [{ q: "virtual devices" }, "xymulate"], [{ tech: techKey("OPFS") }, "xymulate"], [{ tech: techKey("ggwave") }, "frequenora"], [{ q: "sound" }, "frequenora"],
    [{ tech: techKey("Bevy") }, "beantrix"], [{ tech: techKey("Rust"), category: "games" }, "beantrix"], [{ q: "tower-defense" }, "beantrix"]]) {
    assert(found(changes, id), `${id}: ${JSON.stringify(changes)}`);
  }
});
