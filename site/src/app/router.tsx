import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from "react";

// A small history router. Every route is also a real file in the build (see scripts/postbuild.mjs),
// so deep links work on GitHub Pages without a server-side rewrite. Legacy guide URLs keep their
// "<slug>.html" form.
export type Route =
  | { page: "overview" } | { page: "blueprint" } | { page: "registry" } | { page: "az" } | { page: "connections" }
  | { page: "health" } | { page: "about" } | { page: "guides" } | { page: "guide"; slug: string } | { page: "not-found" };

const base = import.meta.env.BASE_URL;
export const href = (path: string) => `${base}${path.replace(/^\//, "")}`;

export const routePaths = { overview: "", blueprint: "blueprint/", registry: "registry/", az: "a-z/", connections: "connections/", health: "health/", about: "about/", guides: "README.html" } as const;
export const guideHref = (slug: string) => href(`${slug}.html`);

export function parseRoute(pathname: string, guideSlugs: ReadonlySet<string>): Route {
  let path = decodeURIComponent(pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, ""));
  if (path === "" || path === "index.html") return { page: "overview" };
  path = path.replace(/index\.html$/, "");
  for (const page of ["blueprint", "registry", "connections", "health", "about"] as const) {
    if (path === page || path === `${page}/`) return { page };
  }
  if (path === "a-z" || path === "a-z/") return { page: "az" };
  if (path === "README.html" || path === "README" || path === "guides/" || path === "guides") return { page: "guides" };
  const slug = path.replace(/\.html$/, "").replace(/\/$/, "");
  if (guideSlugs.has(slug)) return { page: "guide", slug };
  return { page: "not-found" };
}

// ── Scroll ───────────────────────────────────────────────────────────────────
// The browser's automatic restoration runs before the next page has rendered, so it lands in the wrong place (or on the
// footer of a shorter page). The router records a position per history entry and applies it after the page is on screen.
type Intent = { kind: "top" } | { kind: "hash"; id: string } | { kind: "restore"; y: number };
type HistoryState = Record<string, unknown> & { key?: string };

const listeners = new Set<() => void>();
const positions = new Map<string, number>();
let intent: Intent | null = null;
let currentKey = "";
let started = false;
const STORE = "ec.scroll";
const newKey = () => Math.random().toString(36).slice(2, 10);
const historyState = () => (window.history.state ?? {}) as HistoryState;
const hashId = (hash: string) => decodeURIComponent(hash.slice(1));
const save = () => { positions.set(currentKey, window.scrollY); };
const emit = () => { for (const listener of listeners) listener(); };

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  window.history.scrollRestoration = "manual";
  try { for (const [key, y] of JSON.parse(sessionStorage.getItem(STORE) ?? "[]") as [string, number][]) positions.set(key, y); } catch { /* storage unavailable */ }
  const existing = historyState().key;
  currentKey = existing ?? newKey();
  if (!existing) window.history.replaceState({ ...historyState(), key: currentKey }, "");
  const loaded = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (existing && loaded && loaded.type !== "navigate") intent = { kind: "restore", y: positions.get(currentKey) ?? 0 };
  else if (window.location.hash) intent = { kind: "hash", id: hashId(window.location.hash) };
  window.addEventListener("popstate", () => {
    save();
    currentKey = historyState().key ?? "";
    intent = { kind: "restore", y: positions.get(currentKey) ?? 0 };
    emit();
  });
  window.addEventListener("pagehide", () => {
    save();
    try { sessionStorage.setItem(STORE, JSON.stringify([...positions].slice(-50))); } catch { /* storage unavailable */ }
  });
}

/** Called once the routed page is rendered. A restore stays pending while the page is still too short to reach it. */
export function applyScroll() {
  const next = intent;
  if (!next) return;
  if (next.kind === "restore" && document.documentElement.scrollHeight - window.innerHeight < next.y - 1) { window.scrollTo(0, next.y); return; }
  intent = null;
  if (next.kind === "top") window.scrollTo(0, 0);
  else if (next.kind === "restore") window.scrollTo(0, next.y);
  else document.getElementById(next.id)?.scrollIntoView();
}

/** The loading and error states show from the top, never from wherever the previous page was scrolled to. */
export function scrollToPendingTop() { if (intent?.kind === "top") window.scrollTo(0, 0); }

export function navigate(to: string, { replace = false, keepScroll = false, state }: { replace?: boolean; keepScroll?: boolean; state?: Record<string, unknown> } = {}) {
  start();
  const url = new URL(to, window.location.href);
  if (url.href === window.location.href) return;
  const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
  save();
  const key = replace ? currentKey : newKey();
  window.history[replace ? "replaceState" : "pushState"]({ ...(replace ? historyState() : {}), ...state, key }, "", url);
  currentKey = key;
  intent = keepScroll ? null : url.hash ? { kind: "hash", id: hashId(url.hash) } : samePage ? null : { kind: "top" };
  emit();
}

const read = () => ({ pathname: window.location.pathname, search: window.location.search, hash: window.location.hash });

export function useLocation() {
  const [location, setLocation] = useState(read);
  useEffect(() => {
    start();
    const update = () => setLocation(read());
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);
  return location;
}

/** Intercept same-origin, same-base clicks so the app navigates without a reload. */
export function isInternal(anchor: HTMLAnchorElement) {
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download") || anchor.origin !== window.location.origin) return false;
  return anchor.pathname.startsWith(base) && !/\.(?:json|xml|txt|webp|png|svg|ico|webmanifest)$/.test(anchor.pathname);
}

export function onLinkClick(event: MouseEvent<HTMLElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = (event.target as HTMLElement).closest("a");
  if (!anchor || !isInternal(anchor)) return;
  event.preventDefault();
  navigate(anchor.href);
}

export function Link(props: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const { to, ...rest } = props;
  return <a {...rest} href={to} />;
}
