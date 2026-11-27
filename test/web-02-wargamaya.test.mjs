import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assemble } from "../scripts/build.mjs";
import { validateConfig } from "../scripts/validate.mjs";
import { showcaseFingerprint } from "../scripts/showcases.mjs";
import { projectSite } from "../site/scripts/projection.mjs";

// WEB-02 (2026-12-03): the owner published the Wargamaya landing website (Vercel project game-wargamaya) and made the
// project discoverable. It is public so Support can preselect it; Gateway keeps it in the Projects catalog and A–Z
// without a Games planet slot (Gateway's catalog-only placement). Repository visibility was checked on GitHub: private.
const config = assemble();
const consumers = JSON.parse(readFileSync(new URL("../.github/consumers.json", import.meta.url), "utf8"));
const site = projectSite(config, consumers);
const project = config.projects.wargamaya;

test("Wargamaya: public, in development, private repository, live main deployment", () => {
  assert.equal(validateConfig(config).ok, true);
  assert.deepEqual(
    [project.name, project.status, project.lifecycle, project.listing, project.destination, project.repository, project.repositoryVisibility],
    ["Wargamaya", "active", "in-progress", "public", "games", "game-wargamaya", "private"]);
  assert.deepEqual(project.deployments, { main: { name: "wargamaya", subdomain: "wargamaya" } });
  assert.deepEqual(project.tagline, { en: "One world. Many lives.", id: "Satu dunia, banyak kehidupan." });
  assert.deepEqual(project.technologies, ["Godot", "GDScript", "Blender", "glTF", "React", "TypeScript", "Vite", "Tailwind CSS"]);
});

test("Wargamaya: linked as a website, one A–Z membership with a current public-project grant and no eligibility decision", () => {
  assert.deepEqual(config.websiteLinks.filter(entry => entry.id === "wargamaya"), [{ id: "wargamaya", action: "website" }]);
  assert.equal(config.showcases.filter(item => item.kind === "project" && item.id === "wargamaya").length, 1);
  assert.equal(config.showcaseEligibility.some(item => item.id === "wargamaya"), false);
  const grant = config.showcasePublication.find(item => item.kind === "project" && item.id === "wargamaya");
  assert.equal(grant.fingerprint, showcaseFingerprint(config, grant));
});

test("Wargamaya: the website shows it publicly with its stack and site, never its private repository", () => {
  const described = site.projects.find(entry => entry.id === "wargamaya");
  assert.equal(described.repositoryState, "private");
  assert.equal(described.repositoryUrl, undefined);
  assert.deepEqual(described.website, [{ key: "main", url: "https://wargamaya.fikrimarzuki.work" }]);
  assert.deepEqual(described.technologies, project.technologies);
});

test("Wargamaya: its landing website is a registered consumer mapped to the project", () => {
  assert.deepEqual(consumers.consumers.filter(entry => entry.repository === "game-wargamaya").map(entry => [entry.status, entry.notify]), [["compatible", false]]);
  assert.equal(site.consumers.filter(entry => entry.projectId === "wargamaya").length, 1);
});
