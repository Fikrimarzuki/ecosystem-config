// Evidence values that were published and later re-approved on purpose. Historical hash pins restore these exact prior values
// before comparing, which proves that nothing else in the pinned slice changed.
//
// EC-W7 (2026-11-22): canonical thumbnails were added for CareerLens, FM DevTools, FM Monorepo, FM Projects, FM Studios, FM Tools and
// Playground (screenshots of their public sites) and Ecosystem Skills' thumbnail was refreshed. The thumbnail path is bound into the
// source facts, and Gateway's presentation digest binds the artwork bytes, so the official review helpers re-issued exactly these.
export const ecW7Grants = Object.freeze({
  careerLens: { fingerprint: "sha256:798706accadf322112372ce7d860d363b7017311a7ad086b58b75fb127409838", presentationFingerprint: "sha256:e7bcdf9d1332cb49a018f87ce89b9459668f099698403c0a4bc458ac4ac68896" },
  ecosystemSkills: { presentationFingerprint: "sha256:e7018a017f1e4cbc02d01a859815927fd35b4cc2c62be61d6dd90c7d83eb1a1b" },
  devtools: { fingerprint: "sha256:f22fc52ccf5517dd625fb39bb1ff1d74032b9de8f6b40ea1177e122b93507184", presentationFingerprint: "sha256:53c8ef6ec909dccec9f51e81d8abecb758ff23a92d5f8a6d63d3e1fdab460748" },
  fmMonorepo: { fingerprint: "sha256:db5c929fd51f1e5c8dc32b11afbd728a7d523a54f034a78082c88874d3c6effd", presentationFingerprint: "sha256:8995c45cc76b57f9657d7514b147ef9764f7ab81af71e60defb478db4a743005" },
  projects: { fingerprint: "sha256:2b7c598a1a85e6bd0297ca230bdc3fb63c2969e763972f000a9f6c8e5a7578bc", presentationFingerprint: "sha256:918b5a1d94eba97a36b5bcb0f47313fd0ffa6b3e2af56623d52e9581d611305f" },
  tools: { fingerprint: "sha256:025166a948f9d8280cb8baa565e67dc76d74e794ce3b23cd1fa4868117e2856a", presentationFingerprint: "sha256:3069eff5cfa5c1676f3dbfe698f70bbb22c8d74b022ccbcba055eca8bda3c6c4" },
  playground: { fingerprint: "sha256:560e418bff687bcc8dd6c2200986997e4de4733582074782f99c9c0a1f29f941", presentationFingerprint: "sha256:70dd9a8ea95c8dc8195a8b4171a9afc7238507cb3b7bc916bbdd2281eb6c5d81" },
  fmStudios: { fingerprint: "sha256:c68d573bbf2c1f7ec25e42ec183c70a0912560935ed02d004a11692592400e19", presentationFingerprint: "sha256:882b537d2114464cf29f16edaba4571e9d94d17043ddd811ff452b792a584ff9" },
});
export const ecW7Eligibility = Object.freeze({ fmStudios: "sha256:f8bc93dd118003819f5880d0545a1515cf880825a9ca80c353a9be37e7c1f51b" });

// Creative Museum (2026-11-22): Ecosystem Assets' registry description changed from "... a public Asset Studio website." to
// "... a public Creative Museum website." (EN and ID). Gateway's presentation digest binds that description, so the official review
// path (Gateway's catalogPresentations/artworkDigest with scripts/review-showcase.mjs) re-issued exactly this one presentation
// fingerprint. The source fingerprint is unchanged, and the artwork bytes are unchanged.
export const creativeMuseumGrant = Object.freeze({
  id: "ecosystemAssets",
  before: "sha256:ac419d97b5c996e076a4be073ef2f63c4200d82268a773f7ac0edccea30e848c",
  after: "sha256:571890398dcf89c02d599f92a9b1a626317eb18850feb7325eb57bfaf90956bd",
});

// EC-W8 (2026-11-22): the Ecosystem Config and Ecosystem Assets canonical thumbnails were replaced with captures of their redesigned public
// sites (Living Blueprint Overview; Creative Museum entrance). The thumbnail path is unchanged, so source fingerprints and eligibility are
// unchanged; the official review path re-issued exactly these two presentation fingerprints.
export const ecW8Grants = Object.freeze({
  configEcosystem: { before: "sha256:656c117ea0e7c289e4d1c8f2f93f585880e4479d204c0dcdddbb3b5333faab52", after: "sha256:4b782730a05dce43a3b617d5cb339e35d2281d4e99d2b472642c73e56b0b0d32" },
  ecosystemAssets: { before: creativeMuseumGrant.after, after: "sha256:abe5c70e4ab516a3269c17293cf25fe0c7ea3853cacc2c2763e8bf998cdc6479" },
});

/** Restore the EC-W7 prior values on project grants (other grants pass through untouched). */
export const beforeEcW7 = grants => beforeEcW92(grants).map(grant => grant.kind === "project" && Object.hasOwn(ecW7Grants, grant.id) ? { ...grant, ...ecW7Grants[grant.id] } : grant);

// EC-W9 (2026-11-28): ten implemented projects were approved for Portfolio and A–Z. Forgebox moved from Concepts to a hidden
// project (same id), so its concept membership, eligibility, grant and title-only Concepts grant were retired; Kenali Academy's
// description changed, which re-approved only its presentation fingerprint. These exact prior values let historical pins and the
// concept-mechanism tests rebuild the manifests as published at revision 08e5238.
export const ecW9Added = Object.freeze(["fmAuth", "fmMail", "fmLogs", "journigo", "zentralynk", "reelfrym", "relyxee", "forgebox", "ohBabyGrow", "linstem"]);
export const ecW9KenaliGrant = Object.freeze({ before: "sha256:783916f1bf08f7ad3af44252068c628d44e63379a33289338c00ff290190bb06", after: "sha256:7e84e81c9114b7ad0c7a599364e12ac38747ff967937eaa3bc9fc689807a3372" });
const forgeboxConcept = {"id": "forgebox", "title": "Forgebox", "kind": "concept", "order": 10, "status": "planned", "destination": "tools", "description": {"en": "A planned creative sandbox for building 3D worlds and designing playable game experiences.", "id": "Sandbox kreatif yang direncanakan untuk membangun dunia 3D dan merancang pengalaman permainan yang dapat dimainkan."}};
const forgeboxTitleGrant = {"id": "forgebox", "fields": ["title"], "fingerprints": {"fields": {"title": "sha256:af534a918ea0fdfa392c6c267c640288d5e9a978fbc10d49e7cda86f14559ef2"}}};
const forgeboxSlots = {
  showcases: [47, {"kind": "concept", "id": "forgebox"}],
  showcaseEligibility: [10, {"kind": "concept", "id": "forgebox", "surface": "az", "fingerprint": "sha256:145f306d0a24a9723cfe773ab57c20616d56f9d5ddf614c30f29aee9034819fb"}],
  showcasePublication: [47, {"kind": "concept", "id": "forgebox", "surface": "az", "fields": ["title", "description.en", "description.id", "status"], "fingerprint": "sha256:a29d71c50532c410f3390fa3ec7ee4243a99dab088af3948786d0eb0c6943e1a", "presentationFingerprint": "sha256:a5d383e53980effe79980f742521129500100e6922b6d44f324c8afd1eb6078a"}],
};

/** One manifest as it was before EC-W9: the ten additions removed, Forgebox's concept entry back in its slot, Kenali's value restored. */
export function manifestBeforeEcW9(key, list) {
  const rest = manifestBeforeEcW10(key, list).filter(item => !(item.kind === "project" && ecW9Added.includes(item.id)));
  const [index, entry] = forgeboxSlots[key];
  rest.splice(index, 0, structuredClone(entry));
  return key === "showcasePublication"
    ? rest.map(item => item.id === "kenali" ? { ...item, presentationFingerprint: ecW9KenaliGrant.before } : item) : rest;
}

/** The whole configuration with Forgebox still a concept; the other new project records stay (hidden and unselected). */
export function beforeEcW9(config) {
  const projects = { ...config.projects };
  delete projects.forgebox;
  // The restored Ecosystem Skills approval predates its recorded repository (EC-W10.2).
  const { repository: _repository, repositoryVisibility: _visibility, ...skills } = projects.ecosystemSkills;
  projects.ecosystemSkills = skills;
  // Likewise the restored Scriptoria approval predates its website, summary, thumbnail and Active status (EC-UX1.2, 1.3).
  const { deployments: _deployments, description: _description, assets: _assets, lifecycle: _lifecycle, ...scriptoria } = projects.scriptoria;
  projects.scriptoria = { ...scriptoria, status: "paused" };
  // EC-W12.2: the eight websites verified on 2026-12-13 did not exist yet (their deployments are bound into the restored fingerprints).
  for (const id of ecW122Sites) {
    const { deployments: _site, ...rest } = projects[id];
    projects[id] = rest;
  }
  for (const id of ["rekatory", "xymulate", "frequenora"]) {
    projects[id] = { ...projects[id], description: { en: `${projects[id].description.en} It is not deployed yet.`, id: `${projects[id].description.id} Belum di-deploy.` } };
  }
  return { ...config, projects,
    // Forgebox had no project, so no link decision either.
    websiteLinks: (config.websiteLinks ?? []).filter(entry => entry.id !== "forgebox" && entry.id !== "scriptoria" && !ecW122Sites.includes(entry.id)),
    concepts: [structuredClone(forgeboxConcept), ...config.concepts],
    conceptsPublication: [structuredClone(forgeboxTitleGrant)],
    showcases: manifestBeforeEcW9("showcases", config.showcases),
    showcaseEligibility: manifestBeforeEcW9("showcaseEligibility", config.showcaseEligibility),
    showcasePublication: manifestBeforeEcW9("showcasePublication", config.showcasePublication) };
}

// EC-W9.1 (2026-11-28): the Keranjoo, Urusaha and Yunivisi links were released once their hostnames resolved. Their
// presentation now carries the link, so the official review path re-approved exactly these presentation fingerprints.
export const ecW91Grants = Object.freeze({
  keranjoo: "sha256:482b80da50b729549901126dddb390f5156b0d20fdf9cfa54bfd68b26f01dc86",
  urusaha: "sha256:8c8ebb32f54fcb52727b68422f2553bc1389c7bcf4af392bf51b5f87ebedae6d",
  yunivisi: "sha256:19d523c04e2bf29811227f1c8f0ffde98d2a594d6ab88b90d0734f5c28bdd970",
});
/** Restore the pre-EC-W9.1 presentation values (other grants pass through untouched). */
export const beforeEcW91 = grants => beforeEcW92(grants).map(grant => grant.kind === "project" && Object.hasOwn(ecW91Grants, grant.id) ? { ...grant, presentationFingerprint: ecW91Grants[grant.id] } : grant);

// EC-W9.2 (2026-11-28): the owner approved the Momee, Quibiq and FM Watch website links, and FM Watch's thumbnail was recaptured
// with its pairing code masked (same path, so no source fingerprint changed). Exactly these presentation fingerprints were re-approved.
const ecW92Grants = Object.freeze({
  watch: "sha256:b6d53d054a66aef86ce6d155511b9709ecfb734f59421c0aa80b50415ec70d2f",
  momee: "sha256:a36de7604f1b7440cd2e9f3040c2e5b2a64567365d6c75cf8071258dc3d06d6d",
  quibiq: "sha256:f95333b3489b33fb44fbb082dded87cf4ce0238774eba34820567018b79acd0c",
});
/** Restore the pre-EC-W9.2 presentation values (other grants pass through untouched). */
export function beforeEcW92(grants) {
  return beforeEcW93(grants).map(grant => grant.kind === "project" && Object.hasOwn(ecW92Grants, grant.id) ? { ...grant, presentationFingerprint: ecW92Grants[grant.id] } : grant);
}

// EC-W9.3 (2026-11-28): Wedding Vendor Scraper gained its owner-confirmed website and a thumbnail of that landing page. Both are
// source facts, so its eligibility decision and grant were re-issued with the official helpers; nothing else changed.
function beforeEcW93(grants) {
  return beforeEcW102(grants).map(grant => grant.kind === "project" && grant.id === "weddingVendorScraper" ? { ...grant,
    fingerprint: "sha256:3c0f6998458ef617b3379a932667c4600bac1ee93a6ddad775a41a89b7d46c4f",
    presentationFingerprint: "sha256:09a72c4f53b2917294dc6c991de24cd6a74af822105dec59afd128748536c37b" } : grant);
}
export const beforeEcW93Eligibility = decisions => decisions.map(decision => decision.id === "weddingVendorScraper"
  ? { ...decision, fingerprint: "sha256:c6c1083fde3364f82ac2f85964ba16f0e570b5205dff0bfa50e7c066305ff321" } : decision);

// EC-W10 (2026-12-01): seven projects were approved for Portfolio and A–Z. Vynote's description and Kenali Academy's thumbnail changed
// (same path), which re-approved only their presentation fingerprints. These prior values let historical pins stay exact.
export const ecW10Added = Object.freeze(["fmCode", "qwikpad", "wargamaya", "interaya", "jejakara", "vibecade", "ageOfMages"]);
export const ecW10Grants = Object.freeze({
  vynote: { before: "sha256:ee51198ee90f9b6da69e921e1f109528e70b5b542802feef71e6bd4c5735b2d1", after: "sha256:9e9d491de2ef97ac7b7d58e88171fa3ba90fbcc1698fbb6a5b352304accf8932" },
  kenali: { before: "sha256:7e84e81c9114b7ad0c7a599364e12ac38747ff967937eaa3bc9fc689807a3372", after: "sha256:4bcfcece84eb171f6da27e35ef3675a6512d78ddfa229724df1d2623227f0438" },
});
/** One manifest as published at revision bf54ae1: the seven additions removed and the two refreshed values restored. */
export function manifestBeforeEcW10(key, list) {
  const rest = beforeEcW102(list).filter(item => !(item.kind === "project" && ecW10Added.includes(item.id)));
  return key === "showcasePublication"
    ? rest.map(item => item.kind === "project" && Object.hasOwn(ecW10Grants, item.id) ? { ...item, presentationFingerprint: ecW10Grants[item.id].before } : item) : rest;
}

// EC-W10.2 (2026-12-01): Ecosystem Skills' existing public repository was recorded. A public repository is a bound source fact
// and adds a View source link to its presentation, so the official review path re-issued exactly these two fingerprints. The
// seven private repositories recorded at the same time are in no approval payload and re-issued nothing.
export const ecW102Grant = Object.freeze({
  id: "ecosystemSkills",
  before: { fingerprint: "sha256:69fa64ef9c4942581e64239bd05d728ec9531998711d37ccb7646f4e0d517b97", presentationFingerprint: "sha256:4614f99cf3eaf4d29e099083f014ae90960ece8d1cf9e5fa624634788000bb60" },
  after: { fingerprint: "sha256:65494fab27093d10a4a659d1a81d237133a0272ebab281f7a2fe4ffa155c5a17", presentationFingerprint: "sha256:b69a0d37c8e61577fb10e84d9b92e9455ef31d4754e5fa40b5a983eeda27f4e4" },
});
/** Restore the pre-EC-W10.2 values on a grant list; other lists and entries pass through untouched. */
export function beforeEcW102(list) {
  return beforeEcUx12(list).map(item => item.kind === "project" && item.id === ecW102Grant.id && item.presentationFingerprint ? { ...item, ...ecW102Grant.before } : item);
}

// EC-UX1.2 and EC-UX1.3 (2026-12-01): Scriptoria's live website was registered with a summary and a first thumbnail, then it
// became Active with its final wording. Status, deployments and the thumbnail path are bound source facts, and Gateway's
// presentation carries the link, artwork and copy, so the official review path re-issued exactly these two fingerprints.
export const ecUx12Grant = Object.freeze({
  id: "scriptoria",
  before: { fingerprint: "sha256:fdcb93be104a1836bedea1ed3d020a6e6030f921fc074287392d0cd71dbd1931", presentationFingerprint: "sha256:fa6cc69db22fba23fe7bbb0ebea132dd3c63f32ad10d9008b71674a27df7143b" },
  after: { fingerprint: "sha256:3a1cc62d56f7914b089dbae8b9feac1a3e3e89772aefe013e93876e2043ef0ab", presentationFingerprint: "sha256:80fdb0b3ca097653e9a4511f9a2b130fa84e99a788a28d597d3b3812f3d19447" },
});
/** Restore the pre-EC-UX1.2 values on a grant list; other lists and entries pass through untouched. */
export function beforeEcUx12(list) {
  return beforeEcUx16(list).map(item => item.kind === "project" && item.id === ecUx12Grant.id && item.presentationFingerprint ? { ...item, ...ecUx12Grant.before } : item);
}

// EC-UX1.6 (2026-12-03): AI Lab was approved for Gateway Projects and A–Z (hidden, no planet). It appended one entry to each
// manifest and changed nothing else, so historical pins drop exactly that entry.
export const beforeEcUx16 = list => beforeEcW11(list).filter(item => !(item.kind === "project" && item.id === "aiLab"));

// EC-W11 (2026-12-11): nine FM Work projects were approved for Gateway Projects and A–Z (hidden, no planet). Each manifest gained
// one appended entry per project and no existing membership, decision or grant changed, so historical pins drop exactly these.
export const ecW11Added = Object.freeze(["dawai", "fmOrchestrator", "fmOs", "xcess", "hexraft", "gemira", "yoreline", "uvixel", "siara"]);
export const beforeEcW11 = list => beforeEcW12(list).filter(item => !(item.kind === "project" && ecW11Added.includes(item.id)));

// EC-W12 (2026-12-12): five FM Work projects (Inksight's record already existed, unselected) were approved for Gateway Projects
// and A–Z (hidden, no planet). Each manifest gained one appended entry per project and no existing entry changed.
export const ecW12Added = Object.freeze(["rekatory", "inksight", "xymulate", "frequenora", "beantrix"]);

// EC-W13 (2026-12-25): Qala was approved for Gateway Projects and A–Z (hidden, no planet), appended once to each manifest. Fourteen existing
// projects were refreshed against their committed and deployed state (new copy, technologies or thumbnails) and FM Learning's grant, which
// was already stale at ecosystem-config 803f25a, was reissued. Gateway's presentation digest binds the copy, links and artwork bytes, so the
// official review path re-issued exactly these presentation fingerprints (the source and eligibility fingerprints did not change). These
// are the values published at 803f25a, restored before older pins compare (only where the value is still the EC-W13 one, so layered restores stay idempotent). FM Recap is a hidden, planned project with no showcase entry.
export const ecW13Added = Object.freeze(["qala"]);
export const ecW13Grants = Object.freeze({
  "learning": {
    "before": "sha256:ac6c9e78e7c1180d064b93712c7a4d913ecf8adf73774a25d1e1734fc922bf0a",
    "after": "sha256:e892b5f06b1abb89dbc5da62f08aa2643230f910ca32e681a7fcd232250d38ba"
  },
  "littleRoars": {
    "before": "sha256:a1e48d69c559208997d34abf78668520ecbc010ae8184a4404ac9a51eff3cdf8",
    "after": "sha256:bb3f7d551c23ad78bad0755786666adb62043d450d44864dbfb0501eb07d8569"
  },
  "zketchly": {
    "before": "sha256:0498e1ca326c5c6f14062cc5c17d0000929b1a15551c49e451b9901bec2d3423",
    "after": "sha256:0b0ea202b4b0548186db2c82ceb787402f2bddd23689d032b323b9e26fea35e0"
  },
  "vynote": {
    "before": "sha256:9e9d491de2ef97ac7b7d58e88171fa3ba90fbcc1698fbb6a5b352304accf8932",
    "after": "sha256:b4c8ae15c65dc165cfd73b2d891b1a1c55a608953d0321ddeff29e14e1174ef5"
  },
  "ohBabyGrow": {
    "before": "sha256:c47d074990917f0a0ae71cf24eb786501499db59a529a06a7645f92692f3b545",
    "after": "sha256:028347b6852b77a95a44752b19a46f118bd8af456aa70b9b2fa058d3e6b7c762"
  },
  "qwikpad": {
    "before": "sha256:7e203cb6bfb4bf1549b666a04c34b575dce9d33e498e8cbe554b68377771b213",
    "after": "sha256:59d084cd35efe7afc7d6e258d6689ee8fbcbc82efd898dca726d7bfd3b6725da"
  },
  "jejakara": {
    "before": "sha256:3a8882468c4d31d8985b62a29551b155b454e69409d1b15d6087a9d6f94e68db",
    "after": "sha256:58e982597068a946be9184b0506495533c773a319a9e60c85060b6aa0e4ac4be"
  },
  "fmOrchestrator": {
    "before": "sha256:298e253106ad8f71e447ed9f1a6deb8b27b427211d0f415f666b0bd8c5f3f918",
    "after": "sha256:777613d22f9168a9795e8c700db4d06447bc041f3aefc05f736b03fe24ad9493"
  },
  "fmOs": {
    "before": "sha256:609a2b6b3c0dbf1c7cd588a871a09ead4c5e85ca2dc88e0dba12e2fe5309e79b",
    "after": "sha256:e3b24a92972ad72f667df040f686788ae7438163a844b9270d808b39c137c189"
  },
  "xcess": {
    "before": "sha256:ed5085caf54a0ad7a024b1d62614a9b0cfde434309e1fd8bc33149e840249da8",
    "after": "sha256:51293c903a12ff85b11e37aa2dedcf2c506a500af7f57831254504371ab35b2a"
  },
  "hexraft": {
    "before": "sha256:1d2d77d9bfdb1abaf9183f27790964ddc2f343e489ec609669ef3c8c9963d699",
    "after": "sha256:7326ccac142b5715758f59fec73c0e0b5d460d31b90d02eea6c9b1d57c445d81"
  },
  "rekatory": {
    "before": "sha256:c57220426f2c2e313ff76b5939ab2f373788191f461348a6346bf34dd7c97529",
    "after": "sha256:e5363e2a195344d3c1df882413ab56470a5808e2854d280c86641e2432881006"
  },
  "inksight": {
    "before": "sha256:97c55b314be7032a9cbe8fa64c496c6e50af3d87f7c44ec3ed2bb4f20585f6cf",
    "after": "sha256:615b5aa4297f2256cd465a06402f4233ab4319b4d35b50f1d2a17d395f1c8a25"
  },
  "xymulate": {
    "before": "sha256:ca1d932d312ff59203eb2ab2c74b0bc4886419297ecc5276d861feeadc6d8ab2",
    "after": "sha256:e5953a0c81b7c90fa1cc5af4bc1ca82a41973617897193b129bbe8431d487863"
  },
  "beantrix": {
    "before": "sha256:21261fa007caaca319c711e7721033128e4d1c93b8c95981bdb7549fc0e91d31",
    "after": "sha256:67891704e3f51073c7f8c90843a12dc38dba312ba50a9303c4b354c406d95a1e"
  }
});
export const ecW13Technologies = Object.freeze({
  "inksight": {
    "kind": "project",
    "id": "inksight",
    "surface": "az",
    "technologies": [
      "Tauri",
      "Rust",
      "React",
      "TypeScript",
      "Vite",
      "Next.js",
      "Tailwind CSS",
      "Tiptap",
      "Zustand",
      "Zod",
      "SQLite"
    ],
    "fingerprint": "sha256:a745d9ef50bb6f9124c04261b80e541c195ca5c10fdd6bb97a633a7acd8f11c0"
  },
  "jejakara": {
    "kind": "project",
    "id": "jejakara",
    "surface": "az",
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "MapLibre GL JS",
      "Protomaps",
      "PMTiles",
      "OPFS",
      "PWA"
    ],
    "fingerprint": "sha256:e282e072709ecd20758ad74abdaf2096858355e54a2bbd2e12ee1353bc7b6604"
  },
  "littleRoars": {
    "kind": "project",
    "id": "littleRoars",
    "surface": "az",
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Phaser"
    ],
    "fingerprint": "sha256:1d68b64355a82b1c4e2c57cf184847180f2630f678eb6bee13ad0924ddbadeda"
  },
  "ohBabyGrow": {
    "kind": "project",
    "id": "ohBabyGrow",
    "surface": "az",
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "IndexedDB"
    ],
    "fingerprint": "sha256:125c514f34bf4ed36658c021edd0100e93c4887f750d0a3bce769a5ca726c55d"
  },
  "qwikpad": {
    "kind": "project",
    "id": "qwikpad",
    "surface": "az",
    "technologies": [
      "TypeScript",
      "React",
      "Vite",
      "Socket.IO",
      "Phaser",
      "Babylon.js"
    ],
    "fingerprint": "sha256:271e504e15be5573fab30c781e438b04cfd221e87b102ebfc6d23668f7019886"
  },
  "rekatory": {
    "kind": "project",
    "id": "rekatory",
    "surface": "az",
    "technologies": [
      "SvelteKit",
      "Svelte",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Dexie",
      "IndexedDB",
      "Zod",
      "Faker",
      "PWA"
    ],
    "fingerprint": "sha256:7e85ead9f55783fdea3a0dee337504f7abdb7698e8192835881a0fda1ea343f4"
  },
  "vynote": {
    "kind": "project",
    "id": "vynote",
    "surface": "az",
    "technologies": [
      "Tauri",
      "Rust",
      "React",
      "TypeScript",
      "whisper.cpp",
      "Swift"
    ],
    "fingerprint": "sha256:c997779c044f38ff1b4e75b542c3cc6c30e3334b036d301a7d043f2d79036695"
  },
  "zketchly": {
    "kind": "project",
    "id": "zketchly",
    "surface": "az",
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "IndexedDB",
      "React Flow",
      "Tiptap"
    ],
    "fingerprint": "sha256:e89244ef3a3079ddb36d9b1c568c3c79e77a51f5c498bf5e99d935dc67329c3d"
  }
});
export const beforeEcW13 = list => list.filter(item => !(item.kind === "project" && ecW13Added.includes(item.id)))
  .map(item => item.kind === "project" && Object.hasOwn(item, "presentationFingerprint") && Object.hasOwn(ecW13Grants, item.id) && item.presentationFingerprint === ecW13Grants[item.id].after ? { ...item, presentationFingerprint: ecW13Grants[item.id].before } : item);
export const beforeEcW13TechnologyApprovals = approvals => approvals.filter(item => !ecW13Added.includes(item.id)).map(item => ecW13Technologies[item.id] ?? item);

// EC-W12.2 (2026-12-13): eleven owner-confirmed websites; eight records gained a deployment (the other three hostnames did not resolve).
// A deployment is bound into the source facts and Gateway's presentation, so the official review path re-issued exactly these
// eligibility decisions (hidden projects) and grants. These are the prior published values, restored before older pins compare.
export const ecW122Eligibility = Object.freeze({
  "fmCode": "sha256:bf37e9b0cd86d4e13cb41a26daaf9b66d2dc98bb49c70c0a25ccfaf56a72d9be",
  "qwikpad": "sha256:64b2b42463756fb51346fc2f947c8a7edf02ddc3df98900ac2e3045557a48e05",
  "rekatory": "sha256:8707e800f7b6db9574a3bb5512cc06c7d1dd4a26c7d68a6805522637cc36c2db",
  "inksight": "sha256:1d171d805b50079f2c061b0e530cd2cc97efe711ccbb182ab6602da3937afae1",
  "xymulate": "sha256:a41e7be79a07d22693debdbaf8f0f1958aa627abab6aea370fff87ee9e8ef49e",
  "frequenora": "sha256:639de8319b0c88e7c198c8ed23333fa8aeccda4f37e152bf99f07ba033f2f7b5"
});
export const ecW122Grants = Object.freeze({
  "careerLens": {
    "fingerprint": "sha256:4b15350f31f4e1728c32cd8b12320c5fee9621801c6c2f38a02890a087d3d3b4",
    "presentationFingerprint": "sha256:6573ace152c4451ba02f939b5858024a9e6a43fda8ac875e37c1ac99d5d4599a"
  },
  "fmMonorepo": {
    "fingerprint": "sha256:c45806c2a2b2c34a90447372749635ede55db038ba6f56e118821a3ef490b7a4",
    "presentationFingerprint": "sha256:53baa93d26d0268d3ed717ce0a067cc3a9d76be220be6688339e4155e033fefc"
  },
  "fmCode": {
    "fingerprint": "sha256:c04cbd215c498e80cb2740bd5dbc70a64b1a4f7fb2cfd6dac262270fc1435a67",
    "presentationFingerprint": "sha256:9173a8bfb011b477fe3eb761b7506665142de3def31cc2face8fe290acaa98f2"
  },
  "qwikpad": {
    "fingerprint": "sha256:6bc526878b32b836f641ce34ca66bb90d283fdfac0f71555db199513ff016498",
    "presentationFingerprint": "sha256:2d9b66f36d8fe6c2b746d4283ab05ae6d1c417f4f65f3d51ae61b8c9c8a0aeb3"
  },
  "rekatory": {
    "fingerprint": "sha256:8623de7007cd530e46043e2581006c03cc03bd7258ca613c9731250fff3e1bfb",
    "presentationFingerprint": "sha256:15bbb41aeed5d2004aba4278ec87039807482b76ba085b14e969bf10d3fe4f4d"
  },
  "inksight": {
    "fingerprint": "sha256:a9a588c8d3569fbb4472448e5efb7f27a9e93a1bba9c89a6babc1629136ef5d4",
    "presentationFingerprint": "sha256:d93bb7ffec38059fd4002e4712e504dad6c6a3e21d697d8388e7b279fbfa4933"
  },
  "xymulate": {
    "fingerprint": "sha256:d2a20006deb5cc5e6eadf237b7c2d59b3ad9f719e5ea14ce53c6451178da5e2e",
    "presentationFingerprint": "sha256:368d61695e1b91b9b836bf6f054e57a240702a72ba002312a73c9e74e53deb98"
  },
  "frequenora": {
    "fingerprint": "sha256:98024d519743335b466bbdd43d0188e8080784badd54eeede9065de345e79810",
    "presentationFingerprint": "sha256:d5d76aa0534703d2f80b5757fbdbc211214302284bc49b1701149879491742fe"
  }
});
export const ecW122Sites = Object.freeze(["careerLens", "fmCode", "frequenora", "inksight", "fmMonorepo", "qwikpad", "rekatory", "xymulate"]);
export const beforeEcW122 = list => beforeEcW13(list).map(item => {
  if (item.kind !== "project") return item;
  if (Object.hasOwn(item, "presentationFingerprint") && Object.hasOwn(ecW122Grants, item.id)) return { ...item, ...ecW122Grants[item.id] };
  if (!Object.hasOwn(item, "presentationFingerprint") && Object.hasOwn(item, "fingerprint") && Object.hasOwn(ecW122Eligibility, item.id)) return { ...item, fingerprint: ecW122Eligibility[item.id] };
  return item;
});
export const beforeEcW12 = list => beforeEcW122(list).filter(item => !(item.kind === "project" && ecW12Added.includes(item.id)));
