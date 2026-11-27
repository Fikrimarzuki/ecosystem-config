#!/usr/bin/env node
// Explicit owner review only; prints a candidate A–Z technology approval and never writes approvals.
//   node scripts/review-showcase-technologies.mjs config/production.json /tmp/candidate.json
// where candidate.json is {"id": "<project>", "technologies": ["Exact", "Names"]}.
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateConfig } from "./validate.mjs";
import { technologyApprovalProblem, technologyFingerprint } from "../site/scripts/technology-approvals.mjs";

export function reviewShowcaseTechnologies(config, candidate) {
  const valid = validateConfig(config);
  if (!valid.ok) throw new Error(`Cannot review invalid configuration: ${valid.errors.join("; ")}`);
  const approval = { kind: "project", id: candidate.id, surface: "az", technologies: [...(candidate.technologies ?? [])] };
  approval.fingerprint = technologyFingerprint(config, approval);
  const problem = technologyApprovalProblem(config, approval);
  if (problem) throw new Error(`${candidate.id}: ${problem}`);
  return approval;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [configPath, candidatePath] = process.argv.slice(2);
    console.log(JSON.stringify(reviewShowcaseTechnologies(JSON.parse(await readFile(configPath, "utf8")), JSON.parse(await readFile(candidatePath, "utf8"))), null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
