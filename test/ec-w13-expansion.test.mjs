import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { showcaseEligibilityFingerprint, showcaseFingerprint } from "../scripts/showcases.mjs";
import { projectSite } from "../site/scripts/projection.mjs";
import { approvedTechnologies } from "../site/scripts/technology-approvals.mjs";
import { ecW13Added, ecW13Grants, beforeEcW13 } from "./helpers/republished-evidence.mjs";

// EC-W13 (2026-12-25): Qala is registered as one umbrella project (hidden, in Gateway Projects and A–Z, no planet); FM Recap is registered
// as a planned, hidden project with no showcase entry; fifteen existing projects were refreshed against their committed and deployed state.
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble(), approvals = read("site/az-technology-approvals.json");
const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
const sha = path => createHash("sha256").update(readFileSync(new URL(`../${path}`, import.meta.url))).digest("hex");

test("Qala is one hidden, active, in-progress umbrella project with a private repository and no deployment", () => {
  assert.equal(validateConfig(config).ok, true);
  const qala = config.projects.qala;
  assert.deepEqual([qala.name, qala.destination, qala.status, qala.lifecycle, qala.listing, qala.repository, qala.repositoryVisibility],
    ["Qala", "products", "active", "in-progress", "hidden", "app-qala", "private"]);
  // The seven apps are described by the one record, never registered as projects of their own.
  assert.deepEqual(Object.keys(config.projects).filter(id => /^qala/i.test(id)), ["qala"]);
  assert.equal(Object.values(config.projects).filter(project => project.repository === "app-qala").length, 1);
  // No Qala hostname resolved on 2026-12-25, so nothing is registered as deployed and nothing is linked.
  assert.equal(qala.deployments, undefined);
  assert.deepEqual(config.websiteLinks.filter(entry => entry.id === "qala"), []);
  assert.equal(config.concepts.some(concept => concept.id === "qala"), false);
});

test("Qala's copy states its real stage and withholds every religious-content claim", () => {
  const en = config.projects.qala.description.en;
  assert.match(en, /seven independently deployable web apps/);
  assert.match(en, /No reviewed religious content is included yet/);
  assert.match(en, /withheld until qualified reviewers are named/);
  assert.match(en, /Not deployed yet\.$/);
  assert.match(config.projects.qala.description.id, /Belum di-deploy\.$/);
  assert.doesNotMatch(JSON.stringify(config.projects.qala), /reviewed by|scholar-approved|live at|qala[a-z-]*\.fikrimarzuki/i);
  assert.deepEqual(config.projects.qala.technologies, ["React", "TypeScript", "Vite", "React Router", "IndexedDB", "PWA"]);
});

test("Qala has one membership, one hidden eligibility decision, one grant and one technology approval, appended once", () => {
  for (const list of [config.showcases, config.showcaseEligibility, config.showcasePublication, approvals]) {
    assert.deepEqual(list.filter(item => item.id === "qala").map(item => item.kind), ["project"]);
  }
  assert.deepEqual(config.showcases.at(-1), { kind: "project", id: "qala" });
  const decision = config.showcaseEligibility.find(item => item.id === "qala"), grant = config.showcasePublication.find(item => item.id === "qala");
  assert.equal(decision.listing, "hidden");
  assert.equal(decision.fingerprint, showcaseEligibilityFingerprint(config, decision));
  assert.equal(grant.fingerprint, showcaseFingerprint(config, grant));
  assert.deepEqual(approvals.find(item => item.id === "qala").technologies, config.projects.qala.technologies);
  assert.deepEqual(approvedTechnologies(config, approvals).problems, []);
  assert.equal(Object.values(config.projects).filter(project => project.listing === "public").length, 33, "no planet member was added");
  assert.deepEqual([...ecW13Added], ["qala"]);
});

test("Qala's thumbnail is the production-built website's home page", () => {
  const path = config.projects.qala.assets.thumbnail;
  assert.equal(path, "assets/projects/qala/thumbnail.webp");
  const bytes = readFileSync(new URL(`../${path}`, import.meta.url));
  assert.equal(bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12), "RIFFWEBP");
  assert(bytes.length < 50 * 1024);
  assert.equal(sha(path), "da8d5d369c37550b91c1f3b09642d2f6a1e43945dedd255cafbe7daa21f3f4e6");
});

test("FM Recap is planned and hidden with no repository, deployment, technology, thumbnail, showcase entry or link", () => {
  const recap = config.projects.fmRecap;
  assert.deepEqual([recap.name, recap.status, recap.lifecycle, recap.listing, recap.destination], ["FM Recap", "active", "planned", "hidden", "tools"]);
  for (const field of ["repository", "repositoryVisibility", "deployments", "technologies", "assets", "path", "related"]) assert.equal(recap[field], undefined, field);
  assert.match(recap.description.en, /idea only: no repository, code or website exists yet, and the tooling has not been chosen/);
  assert.doesNotMatch(JSON.stringify(recap), /remotion/i, "no unverified technology claim");
  for (const list of [config.showcases, config.showcaseEligibility, config.showcasePublication, approvals, config.websiteLinks]) assert.equal(list.some(item => item.id === "fmRecap"), false);
  assert.equal(config.concepts.some(concept => concept.id === "fmRecap"), false);
  assert.equal(Object.values(config.projects).filter(project => project.repository === "tool-fm-recap").length, 0);
  assert.equal(site.showcases.some(item => item.projectId === "fmRecap"), false);
});

test("every project a retrospective could read has a stable id, status, destination and, when linked, a verified deployment", () => {
  for (const [id, project] of Object.entries(config.projects)) {
    assert.match(id, /^[a-z][a-zA-Z0-9]*$/);
    assert(["active", "paused", "completed", "archived"].includes(project.status), id);
    assert.equal(typeof project.destination, "string", id);
    for (const deployment of Object.values(project.deployments ?? {})) assert(deployment.subdomain !== undefined || deployment.url, id);
  }
  assert.equal(Object.keys(config.projects).length, 102);
});

test("refreshed copy follows the committed and deployed state, not uncommitted work", () => {
  const p = id => config.projects[id].description.en;
  assert.match(p("rekatory"), /104 generators in six studios/);
  assert.match(p("xymulate"), /its local host is not published yet/);
  assert.match(p("xymulate"), /no physical device has been tested/);
  assert.match(p("xcess"), /Smart Scan, which measures one folder you choose, read-only/);
  assert.match(p("xcess"), /It cannot clean anything/);
  assert.match(p("beantrix"), /no person has played it yet/);
  assert.match(p("hexraft"), /only been tested against mocked responses, and it is not deployed yet/);
  assert.match(p("fmOrchestrator"), /service itself is not deployed/);
  assert.match(p("vynote"), /unsigned personal beta built locally; there is no public installer yet/);
  assert.match(p("ohBabyGrow"), /Independent medical and translation reviews are pending/);
  assert.match(p("jejakara"), /not available on the public site/);
  assert.match(p("learning"), /not yet reviewed by a teacher/);
  // Qwikpad: the seven games that exist only in uncommitted work stay out.
  assert.match(p("qwikpad"), /Bomb Tag, Mini Kart and Trivia Battle/);
  assert.doesNotMatch(p("qwikpad"), /Bowling|Doodle|Dungeon|Kitchen|Reel Rush|Sky Bump|Tiny Putt/);
  // Age of Mages and Dawai were verified and left unchanged; their installed states never gained a claim.
  assert.doesNotMatch(JSON.stringify(config.projects.ageOfMages), /verdant|irithel|license/i);
  // The stack lists keep their rule: Xymulate ships no WebAssembly of its own; Inksight does (Harper in the web editor and extension).
  assert.equal(config.projects.xymulate.technologies.includes("WebAssembly"), false);
  assert.equal(config.projects.inksight.technologies.includes("WebAssembly"), true);
});

test("preserved identities, classifications and publication approvals", () => {
  const idsBefore = ["rekatory", "fmOs", "fmOrchestrator", "qwikpad", "littleRoars", "xymulate", "inksight", "xcess", "learning", "zketchly", "dawai", "hexraft", "jejakara", "ohBabyGrow", "beantrix", "vynote", "ageOfMages"];
  for (const id of idsBefore) {
    assert(config.projects[id], id);
    assert.equal(config.showcases.filter(item => item.id === id).length, 1, id);
    assert.equal(config.showcasePublication.filter(item => item.id === id).length, 1, id);
  }
  assert.deepEqual([config.projects.learning.listing, config.projects.learning.destination], ["public", "learning"]);
  assert.deepEqual([config.projects.ageOfMages.repository, config.projects.dawai.technologies.length], [undefined, 9]);
  // Only presentation fingerprints moved (source and eligibility fingerprints bind none of the refreshed fields), and the helper restores exactly them.
  const restored = beforeEcW13(config.showcasePublication);
  assert.equal(restored.length, config.showcasePublication.length - 1);
  for (const [id, { before, after }] of Object.entries(ecW13Grants)) {
    assert.equal(config.showcasePublication.find(item => item.id === id).presentationFingerprint, after, id);
    assert.equal(restored.find(item => item.id === id).presentationFingerprint, before, id);
  }
  assert.equal(config.websiteLinks.find(item => item.id === "ohBabyGrow").action, "website");
  assert.equal(config.websiteLinks.some(item => item.id === "beantrix"), false, "Beantrix's hosted build is not linked until the owner approves it");
});

test("refreshed thumbnails are the reviewed 1280×720 WebP captures", () => {
  const digests = {
    xcess: "75cd36ca04dd99cd3b14baf0dd4087720213a99a612a289e84f0de1910cbff14",
    inksight: "4c62e6d6b5e0b4030cfac0085996a3cf50278187bb83edf2e5719aae55509d79",
    beantrix: "2863b93a389161c31f3377ec894a74e475faaa716cdd5e35a3635ef200675d20",
    jejakara: "dec02e566b099d48376565b140aba5f22ca5ea826179b1d0f5af6e851a9316fd",
    ohBabyGrow: "1efadd68a34aea8db8f8149bcde0b1eeb798d5848e739607f8d058be548f0ecb",
  };
  for (const [id, digest] of Object.entries(digests)) {
    const path = config.projects[id].assets.thumbnail;
    const bytes = readFileSync(new URL(`../${path}`, import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12), "RIFFWEBP", id);
    assert(bytes.length < 50 * 1024, id);
    assert.equal(sha(path), digest, id);
  }
});
