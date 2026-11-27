// A–Z discovery: one view model per authorized entry, plus local search, filtering and ordering. Pure, and its only
// inputs are the public projection (site/scripts/projection.mjs) and interface labels; nothing here reads the registry.
import type { Localized, Project, Showcase } from "./data";

export type Kind = Showcase["kind"];
export type LinkType = "app" | "demo" | "website" | "source";
export type AZEntry = {
  /** Used in `?entry=`: the public project id, or the opaque handle of a concept or case study. */
  slug: string;
  handle: string;
  kind: Kind;
  title: string;
  letter: string;
  summary: string;
  tagline: string;
  category: string;
  categoryLabel: string;
  typeLabel: string;
  status: string;
  statusLabel: string;
  year: number | null;
  technologies: string[];
  image: string | null;
  links: { type: LinkType; url: string }[];
  /** Present only for project entries: the only kind with a registry record to open. */
  projectId: string | null;
};
export type Labels = {
  text: (value?: Localized) => string;
  types: Record<string, string>; categories: Record<string, string>; statuses: Record<string, string>; lifecycle: Record<string, string>;
};

/** Same sort rule Gateway documents: ignore only an exact leading "FM " brand. */
export const sortName = (title: string) => title.trim().startsWith("FM ") ? title.trim().slice(3) : title.trim();

/** The exact "FM " brand shown as a small monogram beside the name; joined names such as "FMCode" are left whole. */
export const splitBrand = (title: string) => title.trim().startsWith("FM ") ? { brand: "FM", name: sortName(title) } : { brand: null, name: title };

/** Case- and accent-insensitive text, with each folded position mapped back to the original string. */
export function foldWithMap(value: string) {
  let text = "", at = 0;
  const map: number[] = [];
  for (const char of value) {
    const folded = char.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
    for (let index = 0; index < folded.length; index += 1) map.push(at);
    text += folded;
    at += char.length;
  }
  return { text, map };
}
export const fold = (value: string) => foldWithMap(value).text;
export const terms = (query: string) => fold(query.slice(0, 100)).split(/\s+/).filter(Boolean);
export const letterOf = (title: string) => { const first = fold(sortName(title)).charAt(0).toUpperCase(); return /^[A-Z]$/.test(first) ? first : "#"; };

/** Character ranges of `value` matched by any term, merged, for highlighting. */
export function matchRanges(value: string, words: readonly string[]): [number, number][] {
  const { text, map } = foldWithMap(value);
  const ranges: [number, number][] = [];
  for (const word of words) {
    for (let at = text.indexOf(word); word && at !== -1; at = text.indexOf(word, at + word.length)) {
      // One- and two-letter words ("go", "ai") only count as whole words, never inside another word.
      const after = text[at + word.length], before = text[at - 1];
      if (word.length > 2 || ((before === undefined || !/[\p{L}\p{N}]/u.test(before)) && (after === undefined || !/[\p{L}\p{N}]/u.test(after)))) {
        const last = map[at + word.length - 1];
        ranges.push([map[at], last + ((value.codePointAt(last) ?? 0) > 0xffff ? 2 : 1)]);
      }
    }
  }
  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return ranges.reduce<[number, number][]>((merged, range) => {
    const previous = merged[merged.length - 1];
    if (previous && range[0] <= previous[1]) previous[1] = Math.max(previous[1], range[1]);
    else merged.push([range[0], range[1]]);
    return merged;
  }, []);
}

export function toEntry(showcase: Showcase, project: Project | undefined, image: string | null, labels: Labels): AZEntry {
  const shared = {
    handle: showcase.handle, kind: showcase.kind, title: showcase.title, letter: letterOf(showcase.title),
    typeLabel: labels.types[showcase.kind] ?? showcase.kind, image,
    slug: showcase.kind === "project" ? showcase.projectId : showcase.handle,
    tagline: "", category: "", categoryLabel: "", status: "", statusLabel: "", year: null, technologies: [] as string[],
    links: [] as AZEntry["links"], projectId: null as string | null,
  };
  if (showcase.kind === "project") {
    const description = labels.text(project?.description), tagline = labels.text(project?.tagline);
    return {
      ...shared,
      projectId: showcase.projectId,
      summary: description || tagline,
      tagline: description && tagline !== description ? tagline : "",
      category: project?.category ?? "", categoryLabel: project ? labels.categories[project.category] ?? project.category : "",
      status: project?.status ?? "", statusLabel: project ? labels.statuses[project.status] ?? project.status : "",
      // A publicly listed project carries them on its record; any other only on its A–Z entry, when approved.
      technologies: showcase.technologies ?? project?.technologies ?? [],
      links: [
        ...(project?.website ?? []).map(site => ({ type: (project?.websiteAction ?? "website") as LinkType, url: site.url })),
        ...(project?.repositoryUrl ? [{ type: "source" as const, url: project.repositoryUrl }] : []),
      ],
    };
  }
  const summary = labels.text({ en: showcase.description.en ?? "", id: showcase.description.id });
  if (showcase.kind === "concept") {
    return { ...shared, summary, status: showcase.status ?? "", statusLabel: showcase.status ? labels.lifecycle[showcase.status] ?? showcase.status : "" };
  }
  return { ...shared, summary, year: showcase.year ?? null, technologies: showcase.technologies ?? [] };
}

/** One filter value per technology: "React" and "React.js", "Node" and "Node.js", "JavaScript" and "Vanilla JavaScript", ".NET"
 * and "dotnet" are the same thing. Related technologies stay apart (React / React Native, Next.js / Nuxt.js, Java / JavaScript).
 * Entries keep showing the wording their record or grant uses. */
const alias: Record<string, string> = { ".net": "dotnet", nodejs: "node", postgres: "postgresql", tailwind: "tailwind css", reactjs: "react", vuejs: "vue", expressjs: "express" };
export const techKey = (name: string) => { const key = fold(name).replace(/\.js$/, "").replace(/^vanilla /, "").trim(); return alias[key] ?? key; };
/** Where several spellings occur, the filter shows the conventional one; otherwise the shortest. */
const preferredLabel: Record<string, string> = { node: "Node.js", express: "Express.js", vue: "Vue.js", dotnet: ".NET", postgresql: "PostgreSQL", react: "React", javascript: "JavaScript" };

export type Filters = { q: string; type: string; category: string; tech: string; status: string; letter: string; sort: string; entry: string };
export const FILTER_KEYS = ["q", "type", "category", "tech", "status", "letter", "sort"] as const;
export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  return Object.fromEntries([...FILTER_KEYS, "entry"].map(key => [key, params.get(key) ?? ""])) as Filters;
}
export function writeSearch(search: string, changes: Partial<Record<keyof Filters, string | null>>) {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) if (value) params.set(key, value); else params.delete(key);
  const result = params.toString();
  return result ? `?${result}` : "";
}

/** Every word must match somewhere (partial matches count). Higher is better; null means no match. */
export function score(entry: AZEntry, words: readonly string[]): number | null {
  if (!words.length) return 0;
  const title = fold(entry.title), name = fold(sortName(entry.title)), summary = fold(`${entry.tagline} ${entry.summary}`);
  const technologies = entry.technologies.map(fold), labels = fold(`${entry.typeLabel} ${entry.categoryLabel}`);
  let total = 0;
  for (const word of words) {
    const short = word.length <= 2;   // "go", "ai": whole words only, so "go" never matches "Godot" or "goals"
    const startsWord = (text: string, w: string) => text.split(/[^\p{L}\p{N}]+/u).some(part => short ? part === w : part.startsWith(w));
    const best = title === word || name === word ? 100 : !short && (title.startsWith(word) || name.startsWith(word)) ? 60 : startsWord(title, word) ? 45 : !short && title.includes(word) ? 30
      : technologies.some(item => item === word || techKey(item) === techKey(word)) ? 25 : !short && technologies.some(item => item.includes(word)) ? 20
      : !short && labels.includes(word) ? 12 : startsWord(summary, word) ? 8 : !short && summary.includes(word) ? 5 : 0;
    if (!best) return null;
    total += best;
  }
  return total + (words.length > 1 && title.includes(words.join(" ")) ? 40 : 0);
}

/** Search and filters (everything except the letter, so the letter rail can show what is still reachable). */
export function search(entries: readonly AZEntry[], filters: Pick<Filters, "q" | "type" | "category" | "tech" | "status" | "sort">, locale: string) {
  const words = terms(filters.q);
  const collator = new Intl.Collator(locale, { sensitivity: "base", numeric: true });
  const alphabetical = (a: AZEntry, b: AZEntry) => collator.compare(sortName(a.title), sortName(b.title)) || collator.compare(a.title, b.title);
  const ranked = words.length > 0 && filters.sort !== "az";
  const results = entries.flatMap(entry => {
    if ((filters.type && entry.kind !== filters.type) || (filters.category && entry.category !== filters.category)
      || (filters.status && entry.status !== filters.status) || (filters.tech && !entry.technologies.some(name => techKey(name) === filters.tech))) return [];
    const value = score(entry, words);
    return value === null ? [] : [{ entry, value }];
  }).sort((a, b) => (ranked ? b.value - a.value : 0) || alphabetical(a.entry, b.entry)).map(item => item.entry);
  return { results, words, ranked };
}

const statusOrder = ["active", "in-progress", "planned", "paused", "completed", "archived"];
const kindOrder: Kind[] = ["project", "concept", "case"];

/** Technology choices reachable with the other filters as they are, so none of them leads to an empty list. */
export function technologyOptions(entries: readonly AZEntry[], filters: Pick<Filters, "q" | "type" | "category" | "tech" | "status" | "sort" | "letter">, locale: string) {
  const reachable = search(entries, { ...filters, tech: "" }, locale).results.filter(entry => !filters.letter || entry.letter === filters.letter);
  const { technologies } = facets(reachable);
  // The chosen one stays listed even if another filter has since emptied it, so it can be seen and removed.
  const chosen = filters.tech && !technologies.some(item => item.value === filters.tech) ? facets(entries).technologies.find(item => item.value === filters.tech) : undefined;
  const all = chosen ? [{ ...chosen, count: 0 }, ...technologies] : technologies;
  return { all, quick: all.filter(item => item.count > 1 || item.value === filters.tech).slice(0, 6) };
}

/** Only values that occur in the public entries are ever offered. */
export function facets(entries: readonly AZEntry[]) {
  const tally = (value: (entry: AZEntry) => [string, string][]) => {
    const found = new Map<string, { value: string; label: string; count: number }>();
    for (const entry of entries) {
      for (const [key, label] of new Map(value(entry))) {
        if (!key) continue;
        const item = found.get(key) ?? { value: key, label, count: 0 };
        if (label.length < item.label.length) item.label = label;
        item.count += 1;
        found.set(key, item);
      }
    }
    return [...found.values()];
  };
  const technologies = tally(entry => entry.technologies.map(name => [techKey(name), name]))
    .map(item => ({ ...item, label: preferredLabel[item.value] ?? item.label })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  return {
    types: tally(entry => [[entry.kind, entry.typeLabel]]).sort((a, b) => kindOrder.indexOf(a.value as Kind) - kindOrder.indexOf(b.value as Kind)),
    categories: tally(entry => [[entry.category, entry.categoryLabel]]).sort((a, b) => a.label.localeCompare(b.label)),
    statuses: tally(entry => [[entry.status, entry.statusLabel]]).sort((a, b) => statusOrder.indexOf(a.value) - statusOrder.indexOf(b.value)),
    technologies,
    withTechnologies: entries.filter(entry => entry.technologies.length > 0).length,
  };
}

/** The chips a card shows: whatever the visitor searched or filtered for first, then the approved order. */
export function cardTechnologies(entry: AZEntry, words: readonly string[], tech: string, limit = 3) {
  const wanted = (name: string) => techKey(name) === tech || words.some(word => fold(name).includes(word));
  const ordered = [...entry.technologies.filter(wanted), ...entry.technologies.filter(name => !wanted(name))];
  return { shown: ordered.slice(0, limit), more: Math.max(0, ordered.length - limit) };
}
