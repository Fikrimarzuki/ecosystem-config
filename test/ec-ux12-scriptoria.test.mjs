import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { showcaseFingerprint } from "../scripts/showcases.mjs";
import { projectSite } from "../site/scripts/projection.mjs";
import { ecUx12Grant } from "./helpers/republished-evidence.mjs";

// EC-UX1.2 and 1.3: Scriptoria's live website, final status, wording and thumbnail.
const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const config = assemble();
const record = config.projects.scriptoria;

test("the same record is Active and in development; identity, category, planet listing and private repository are unchanged", () => {
  assert.deepEqual([record.name, record.status, record.lifecycle, record.listing, record.destination, record.repository, record.repositoryVisibility],
    ["Scriptoria", "active", "in-progress", "public", "games", "game-scriptoria", "private"]);
  assert.deepEqual(record.deployments, { main: { name: "scriptoria", subdomain: "scriptoria" } });
  // Current game title, honest stage, and Target Protocol (what the thumbnail shows) set apart from the main game.
  for (const text of [record.description.en, record.description.id]) assert(text.startsWith("Scriptoria: Debug Protocol ") && text.includes("Target Protocol"), text);
  assert.match(record.description.en, /in development\..*playable browser demo\..*Target Protocol, a short practice range separate from the main game\.$/);
  assert.match(record.description.id, /sedang dikembangkan\..*terpisah dari gim utama\.$/);
  assert.doesNotMatch(record.description.en, /complete|full campaign|finished|paused/i);
  // EC-UX1.5: its stack was verified from the game's own code (public listing, so the registry shows it directly).
  assert.deepEqual(record.technologies, ["React", "TypeScript", "Vite", "Babylon.js", "Zustand"]);
  assert.deepEqual(config.websiteLinks.filter(item => item.id === "scriptoria"), [{ id: "scriptoria", action: "demo" }]);
  assert.equal(Object.values(config.projects).filter(project => /scriptoria/i.test(project.name)).length, 1);
  assert.equal(createHash("sha256").update(readFileSync(new URL(`../${record.assets.thumbnail}`, import.meta.url))).digest("hex"),
    "12a43065b4d0369a59b8ed83d5303a4ea95cbc30014b2a912b0ae5e4a065cc5b");
});

test("only its A–Z approval was re-issued, and the website shows it with a demo link and no source link", () => {
  const grant = config.showcasePublication.find(item => item.id === "scriptoria");
  assert.deepEqual([grant.fingerprint, grant.presentationFingerprint], [ecUx12Grant.after.fingerprint, ecUx12Grant.after.presentationFingerprint]);
  assert.equal(grant.fingerprint, showcaseFingerprint(config, grant));
  const without = structuredClone(config); delete without.projects.scriptoria.deployments; without.websiteLinks = without.websiteLinks.filter(item => item.id !== "scriptoria");
  assert.equal(validateConfig(without).ok, false, "the approval is stale without the website it was reviewed with");
  const approvals = read("site/az-technology-approvals.json");
  assert.equal(approvals.some(item => item.id === "scriptoria"), false, "a public listing needs no website approval");
  const site = projectSite(config, read(".github/consumers.json"), { technologyApprovals: approvals });
  const project = site.projects.find(item => item.id === "scriptoria");
  assert.deepEqual([project.website, project.websiteAction, project.thumbnail, project.repositoryUrl], [[{ key: "main", url: "https://scriptoria.fikrimarzuki.work" }], "demo", true, undefined]);
});

// Release coupling: the A–Z presentation approval was computed with Gateway's copy, so the two must say the same thing.
const gateway = new URL("../../web-gateway/lib/", import.meta.url);
test("Gateway's catalog copy and planet row say what the registry says", { skip: !existsSync(new URL("portfolio-content.ts", gateway)) }, () => {
  const content = readFileSync(new URL("portfolio-content.ts", gateway), "utf8"), planets = readFileSync(new URL("planet-presentation.ts", gateway), "utf8");
  const line = `  scriptoria: { en: ${JSON.stringify(record.description.en)}, id: ${JSON.stringify(record.description.id)} },`;
  assert(content.includes(line), "catalog and A–Z copy");
  // Gateway requires the planet row to be the catalog text word for word.
  for (const language of ["en", "id"]) assert(planets.includes(`${language}: ${JSON.stringify(record.description[language])},`), `planet row ${language}`);
});

