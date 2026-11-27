// Route-navigation regression. Moving between everyday pages must never depend on downloading a page file, and a page
// that is still loading or has failed must still show something. Renders the real app on the server through Vite.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
let vite, React, render, App, I18nProvider, ThemeProvider, RouteState, router;

function visit(path) {
  const url = new URL(path, "http://site.test");
  globalThis.window = { location: url, history: { state: null }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }) };
  globalThis.document = { documentElement: { getAttribute: name => name === "lang" ? "en" : "light" } };
  return render(React.createElement(ThemeProvider, null, React.createElement(I18nProvider, null, React.createElement(App))));
}
const heading = html => html.match(/<main[^>]*>[\s\S]*?<h1[^>]*>(.*?)<\/h1>/)?.[1];

before(async () => {
  execFileSync(process.execPath, ["site/scripts/build-data.mjs"], { cwd: root, stdio: "ignore" });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { onLine: true, language: "en" } });
  const { createServer } = await import("vite");
  vite = await createServer({ configFile: `${root}site/vite.config.mts`, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } });
  React = await import("react");
  ({ renderToString: render } = await import("react-dom/server"));
  ({ default: App } = await vite.ssrLoadModule("/src/App.tsx"));
  ({ I18nProvider } = await vite.ssrLoadModule("/src/app/i18n.tsx"));
  ({ ThemeProvider } = await vite.ssrLoadModule("/src/app/theme.tsx"));
  RouteState = await vite.ssrLoadModule("/src/components/RouteState.tsx");
  router = await vite.ssrLoadModule("/src/app/router.tsx");
});
after(() => vite?.close());

test("everyday pages render at once, with no page file to wait for", () => {
  for (const [path, title] of [["/a-z/", "A–Z Showcase"], ["/connections/", "Connections"], ["/connections", "Connections"], ["/registry/", "Project registry"],
    ["/health/", "Registry health"], ["/about/", "What this is"]]) {
    const html = visit(path);
    assert.equal(heading(html), title, path);
    assert(!html.includes("Loading page…"), `${path}: waits for a download`);
    assert(html.includes("site-header") && html.includes("site-footer"), path);
  }
});

test("the heavy sections show a labelled loading state, never an empty main region", () => {
  for (const path of ["/blueprint/", "/README.html"]) {
    const main = visit(path).match(/<main[^>]*>([\s\S]*)<\/main>/)[1];
    assert(main.includes("Loading page…") && main.includes('role="status"'), path);
  }
});

test("a failed page is caught, explained, and cleared by moving on", () => {
  const { RouteBoundary, RouteError } = RouteState;
  assert.deepEqual(RouteBoundary.getDerivedStateFromError(new Error("Failed to fetch dynamically imported module")), { failed: true });
  assert.equal(RouteBoundary.getDerivedStateFromProps({ resetKey: "/blueprint/" }, { failed: true, resetKey: "/blueprint/" }), null);
  assert.deepEqual(RouteBoundary.getDerivedStateFromProps({ resetKey: "/a-z/" }, { failed: true, resetKey: "/blueprint/" }), { failed: false, resetKey: "/a-z/" });
  const html = render(React.createElement(I18nProvider, null, React.createElement(RouteError)));
  assert.match(html, /role="alert"[\s\S]*This page couldn&#x27;t be shown[\s\S]*<button[^>]*>Reload page<\/button>/);
});

test("deep links resolve to their pages", () => {
  const guides = new Set(["configuration"]);
  for (const [path, page] of [["/a-z/", "az"], ["/a-z", "az"], ["/connections/index.html", "connections"], ["/configuration.html", "guide"], ["/nope", "not-found"]]) {
    assert.equal(router.parseRoute(path, guides).page, page, path);
  }
});

test("cards have one detail link and one optional website action, never nested", () => {
  const html = visit("/a-z/");
  const cards = html.match(/<article class="az-card"[\s\S]*?<\/article>/g);
  assert(cards.length > 80);
  for (const card of cards) {
    let depth = 0;
    for (const [, closing] of card.matchAll(/<(\/?)(?:a|button)[\s>]/g)) {
      depth += closing ? -1 : 1;
      assert(depth <= 1, "nested interactive control");
    }
    assert.equal(card.match(/class="az-card-link"/g).length, 1);
    assert((card.match(/az-action/g)?.length ?? 0) + (card.match(/No public link/g)?.length ?? 0) === 1, "exactly one action or the no-link state");
  }
  assert(!html.includes("Registry record</a>"), "the registry button moved into the detail view");
});

test("a direct entry link renders its detail; only project entries offer a registry record", () => {
  const detail = html => html.match(/<dialog class="az-detail"[\s\S]*?<\/dialog>/)[0];
  const project = detail(visit("/a-z/?entry=interaya"));
  assert(project.includes("Interaya CRM") && project.includes("View demo") && project.includes('href="/registry/?project=interaya"') && project.includes("View registry record"));
  assert(!project.includes("View source"), "private repository offers no source link");
  assert(detail(visit("/a-z/?entry=ecosystemSkills")).includes("https://github.com/Fikrimarzuki/ecosystem-skills"));
  const handle = visit("/a-z/").match(/data-entry="([0-9a-f]{12})"/)[1];
  const study = detail(visit(`/a-z/?entry=${handle}`));
  assert(study.includes("Case study") && study.includes("No public link"));
  assert(!study.includes("View registry record") && !study.includes("Category"));
  assert.equal(detail(visit("/a-z/?entry=nope")).includes("az-detail-inner"), false);
});
