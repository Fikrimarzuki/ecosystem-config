import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { showcaseEligibilityFingerprint, showcaseFingerprint } from "../scripts/showcases.mjs";
import { plannedRepositoryIds, projectSite, repositoryState } from "../site/scripts/projection.mjs";
import { beforeEcW13, ecW102Grant, ecW10Added, ecW10Grants, manifestBeforeEcW10 } from "./helpers/republished-evidence.mjs";

// EC-W10: seven projects approved by the owner for Gateway Projects and A–Z. Hidden (no planet).
const config = assemble();
const sha = value => createHash("sha256").update(value).digest("hex");
// id: [name, category, repository (only where the GitHub repository exists), subdomain, lifecycle, thumbnail SHA-256]
const expected = {
  fmCode: ["FMCode","tools",null,"fmcode","in-progress","30d4ff896a9fa1e33ae38fe61e462a4fc8a44954b4fd16d8a590fd28cdc50f24"],
  qwikpad: ["Qwikpad","platforms",null,"qwikpad","in-progress","f27c23836825c2d25b586371486978457ed8d8cd78fa38cfb7e73087ceb0a5de"],
  // WEB-02 (2026-12-03): wargamaya gained its verified private repository and live deployment, and became public (test/web-02-wargamaya.test.mjs).
  wargamaya: ["Wargamaya","games","game-wargamaya","wargamaya","in-progress","b4e3eecda491065f4cc7286672ace925a3b15e05e86421a89a93f264082a9075"],
  interaya: ["Interaya CRM","platforms","web-interaya","interaya",null,"4de4c09dc310d761a627bf852da2b367037ba997f02f221f911da41e0ef3b884"],
  jejakara: ["Jejakara","tools","web-jejakara","jejakara","in-progress","dec02e566b099d48376565b140aba5f22ca5ea826179b1d0f5af6e851a9316fd"],
  vibecade: ["Vibecade","games","web-vibecade","vibecade",null,"ccbe6ee06ce3867a71c6811ad589235b9c791dd73a7d0ad9e970be23f356484b"],
  ageOfMages: ["Age of Mages","games",null,null,"in-progress","4f9f73bf65ddae64ffcb2b04c80cb66eca661168ca7d9125c7d6e7c3b0fa8a5e"],
};
// SHA-256 of JSON.stringify of each manifest exactly as committed at bf54ae1.
const PUBLISHED = ["5c4a1edc48fa38c269ef6cc0686a761894cc66a9938b7322dacc441dac5df003","092e6d271efdf4a20333455e3676a77aaaefec3e8eca4d509089b629538121a0","2be62aa15ef1e43aa3bfb72334060fb175a448bd93e4f1942f8003e16737940c"];
const site = projectSite(config, JSON.parse(readFileSync(new URL("../.github/consumers.json", import.meta.url), "utf8")));

test("seven projects: identity, category, hidden listing, lifecycle, repository, deployment and thumbnail", () => {
  assert.deepEqual([...ecW10Added].sort(), Object.keys(expected).sort());
  for (const [id, [name, destination, repository, subdomain, lifecycle, thumbnail]] of Object.entries(expected)) {
    const project = config.projects[id];
    assert.deepEqual([project.name, project.destination, project.status, project.listing], [name, destination, "active", id === "wargamaya" ? "public" : "hidden"], id);
    assert.deepEqual([project.repository ?? null, project.repositoryVisibility ?? null], [repository, repository ? "private" : null], id);
    assert.equal(project.deployments?.main.subdomain ?? null, subdomain, id);
    assert.equal(project.lifecycle ?? null, lifecycle, id);
    assert(project.description.en && project.description.id, id);
    assert.equal(Object.values(config.projects).filter(other => other.name === name).length, 1, `${name} registered once`);
    if (!thumbnail) { assert.equal(project.assets, undefined, id); continue; }
    assert.equal(project.assets.thumbnail, `assets/projects/${id}/thumbnail.webp`, id);
    assert.equal(sha(readFileSync(new URL(`../${project.assets.thumbnail}`, import.meta.url))), thumbnail, id);
  }
});

test("Age of Mages publishes one screenshot and no repository, link or collaborator detail", () => {
  const project = config.projects.ageOfMages;
  for (const key of ["repository", "repositoryVisibility", "deployments", "links"]) assert.equal(project[key], undefined, key);
  assert.deepEqual(project.assets, { thumbnail: "assets/projects/ageOfMages/thumbnail.webp" });
  assert.equal(config.websiteLinks.some(entry => entry.id === "ageOfMages"), false);
  assert.match(project.description.en, /in development/);
  assert.match(project.description.en, /together with a friend/);
  assert.match(project.description.en, /no public release/);
  assert.doesNotMatch(JSON.stringify(project), /steam|github/i);
});

test("the mistaken working title leaves no identity, record or evidence behind", () => {
  assert.doesNotMatch(JSON.stringify(config), /ageOfDarkness|age of darkness|age-of-darkness/i);
  assert.equal(Object.values(config.projects).filter(project => project.name === "Age of Mages").length, 1);
});

test("planned repositories are claimed nowhere in the registry", () => {
  assert.deepEqual([...plannedRepositoryIds].sort(), ["fmCode", "qwikpad"]); // WEB-02 (2026-12-03): wargamaya's repository is now recorded.
  for (const id of plannedRepositoryIds) assert.deepEqual([config.projects[id].repository, config.projects[id].repositoryVisibility], [undefined, undefined], id);
  assert.doesNotMatch(JSON.stringify(config.projects), /app-fmcode|web-qwikpad/);
  assert.doesNotMatch(JSON.stringify(site), /app-fmcode|web-qwikpad/);
});

test("repository state: public, private, planned and unlisted are distinct, and only public links", () => {
  assert.equal(repositoryState("x", { repository: "r", repositoryVisibility: "public" }), "public");
  assert.equal(repositoryState("x", { repository: "r", repositoryVisibility: "private" }), "private");
  assert.equal(repositoryState("fmCode", {}), "planned");
  assert.equal(repositoryState("fmCode", { repository: "r", repositoryVisibility: "private" }), "private", "the record wins once it exists");
  assert.equal(repositoryState("x", {}), "unlisted");
  for (const project of site.projects) {
    const record = config.projects[project.id];
    assert.equal(project.repositoryState, repositoryState(project.id, record), project.id);
    assert.equal(project.repositoryState === "private", record.repositoryVisibility === "private", `${project.id}: never private without a record`);
    assert.equal(Boolean(project.repositoryUrl), project.repositoryState === "public", project.id);
  }
  assert.deepEqual(["fmCode", "wargamaya", "qwikpad", "ageOfMages", "interaya"].map(id => site.projects.find(project => project.id === id).repositoryState),
    ["planned", "private", "planned", "unlisted", "private"]); // WEB-02 (2026-12-03): wargamaya recorded as private.
});

test("each repository state has its own English and Indonesian label", () => {
  const source = readFileSync(new URL("../site/src/app/i18n.tsx", import.meta.url), "utf8");
  for (const label of ['source: "View source"', 'privateSource: "Private repository"', 'plannedSource: "Repository planned"', 'unlistedSource: "Repository not listed"',
    'source: "Lihat kode sumber"', 'privateSource: "Repositori privat"', 'plannedSource: "Repositori direncanakan"', 'unlistedSource: "Repositori tidak dicantumkan"']) {
    assert(source.includes(label), label);
  }
});

test("link decisions cover exactly the live sites (three in EC-W10, wargamaya added in WEB-02, fmCode and qwikpad in EC-W12.2)", () => {
  assert.deepEqual(ecW10Added.map(id => [id, config.websiteLinks.find(entry => entry.id === id)?.action]).filter(([, action]) => action),
    [["fmCode", "website"], ["qwikpad", "app"], ["wargamaya", "website"], ["interaya", "demo"], ["jejakara", "website"], ["vibecade", "app"]]);
});

test("each has exactly one membership, one hidden eligibility decision and one project grant", () => {
  for (const id of ecW10Added) {
    if (id === "wargamaya") continue; // WEB-02 (2026-12-03): public now, so it has no eligibility decision; covered by test/web-02-wargamaya.test.mjs.
    for (const list of [config.showcases, config.showcaseEligibility, config.showcasePublication]) {
      assert.deepEqual(list.filter(item => item.id === id).map(item => item.kind), ["project"], id);
    }
    const decision = config.showcaseEligibility.find(item => item.id === id);
    const grant = config.showcasePublication.find(item => item.id === id);
    assert.equal(decision.listing, "hidden", id);
    assert.equal(decision.fingerprint, showcaseEligibilityFingerprint(config, decision), id);
    assert.equal(grant.fingerprint, showcaseFingerprint(config, grant), id);
  }
  assert.deepEqual([config.showcases.length, config.showcaseEligibility.length, config.showcasePublication.length], [105, 67, 105]); // EC-W13: +1 each (qala). EC-W12: +5 each. EC-W11: +9 each. EC-UX1.6: +1 (aiLab).
});

test("nothing else moved: undoing EC-W10 reproduces the manifests published at bf54ae1", () => {
  for (const [id, { after }] of Object.entries(ecW10Grants)) assert.equal(beforeEcW13(config.showcasePublication).find(grant => grant.id === id).presentationFingerprint, after, id); // EC-W13 re-issued Vynote's presentation; the helper restores the 803f25a value
  assert.deepEqual(["showcases", "showcaseEligibility", "showcasePublication"].map(key => sha(JSON.stringify(manifestBeforeEcW10(key, config[key])))), PUBLISHED);
  assert.equal(validateConfig(config).ok, true);
});

test("no new planet member, and the website projection exposes no repository or technology", () => {
  assert.equal(Object.values(config.projects).filter(project => project.listing === "public").length, 33); // WEB-02 (2026-12-03): wargamaya (Gateway catalog-only).
  for (const [id, [, , repository, subdomain, , thumbnail]] of Object.entries(expected)) {
    if (id === "wargamaya") continue; // Public since WEB-02; see test/web-02-wargamaya.test.mjs.
    const described = site.projects.find(project => project.id === id);
    assert.equal(described.visibility, "showcase", id);
    assert.equal(described.technologies, undefined, id);
    assert.equal(described.repositoryUrl, undefined, id);
    assert.equal(described.thumbnail, Boolean(thumbnail), id);
    assert.deepEqual(described.website, subdomain ? [{ key: "main", url: `https://${subdomain}.fikrimarzuki.work` }] : [], id);
    assert.equal(site.showcases.filter(entry => entry.projectId === id).length, 1, id);
    if (repository) assert(!JSON.stringify(site).includes(`"${repository}"`), `${id}: repository name`);
  }
});

// EC-W10.2: eight existing repositories recorded after verification on GitHub.
const recorded = { ecosystemSkills: ["ecosystem-skills", "public"], keranjoo: ["web-keranjoo", "private"], linstem: ["web-linstem", "private"], quibiq: ["web-quibiq", "private"],
  urusaha: ["web-urusaha", "private"], xyz: ["web-xyz", "private"], yourSpace: ["web-yourspace", "private"], yunivisi: ["web-yunivisi", "private"] };

test("the eight verified repositories are recorded; only the intentional records have none", () => {
  for (const [id, [repository, visibility]] of Object.entries(recorded)) {
    assert.deepEqual([config.projects[id].repository, config.projects[id].repositoryVisibility], [repository, visibility], id);
    assert.equal(site.projects.find(project => project.id === id).repositoryState, visibility, id);
  }
  assert.deepEqual(Object.entries(config.projects).filter(([, project]) => !project.repository).map(([id]) => id).sort(), ["ageOfMages", "fmCode", "fmRecap", "qwikpad"]); // EC-W13: fmRecap is planned, with no repository yet. WEB-02 (2026-12-03): wargamaya recorded.
  const visibilities = Object.values(config.projects).map(project => project.repositoryVisibility);
  assert.deepEqual([visibilities.filter(v => v === "public").length, visibilities.filter(v => v === "private").length], [7, 91]); // EC-W13: +1 (qala, private). EC-W12: +5 (inksight recorded; rekatory, xymulate, frequenora, beantrix new). EC-W11: +7 (fmOrchestrator and hexraft recorded; fmOs, xcess, yoreline, uvixel, siara new). Gemira (+1) was registered before. // Dawai M2: +1 private (app-dawai). EC-UX1.6: +1 private (lab-ai). WEB-02: +1 private (game-wargamaya).
});

test("only Ecosystem Skills gains a source link; private names reach no website projection", () => {
  assert.equal(site.projects.find(project => project.id === "ecosystemSkills").repositoryUrl, "https://github.com/Fikrimarzuki/ecosystem-skills");
  for (const [id, [repository, visibility]] of Object.entries(recorded)) {
    if (visibility !== "private") continue;
    assert.equal(site.projects.find(project => project.id === id).repositoryUrl, undefined, id);
    assert(!JSON.stringify(site).includes(`"${repository}"`) && !JSON.stringify(site).includes(`/${repository}`), repository);
  }
});

test("only the Ecosystem Skills approval was re-issued, and it binds the public repository", () => {
  const grant = config.showcasePublication.find(item => item.id === ecW102Grant.id);
  assert.deepEqual([grant.fingerprint, grant.presentationFingerprint], [ecW102Grant.after.fingerprint, ecW102Grant.after.presentationFingerprint]);
  assert.equal(grant.fingerprint, showcaseFingerprint(config, grant));
  const without = structuredClone(config); delete without.projects.ecosystemSkills.repository; delete without.projects.ecosystemSkills.repositoryVisibility;
  assert.equal(validateConfig(without).ok, false, "the approval is stale without the repository it was reviewed with");
});
