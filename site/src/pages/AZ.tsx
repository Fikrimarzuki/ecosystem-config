import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AZCard, AZDetail } from "../components/AZEntryView";
import { SearchField, Segmented, SelectField } from "../components/Controls";
import { Icon } from "../components/Icons";
import { facets, FILTER_KEYS, readFilters, search, technologyOptions, toEntry, writeSearch, type AZEntry, type Filters } from "../app/azSearch";
import { caseThumbnailSrc, data, projectById, thumbnailSrc } from "../app/data";
import { useI18n } from "../app/i18n";
import { guideHref, navigate, useLocation } from "../app/router";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const cleared = Object.fromEntries(FILTER_KEYS.map(key => [key, null])) as Partial<Record<keyof Filters, null>>;

export default function AZ() {
  const { t, text, language } = useI18n();
  const location = useLocation();
  const filters = readFilters(location.search);
  const [panelOpen, setPanelOpen] = useState(false);

  const entries = useMemo(() => data.showcases.map(item => {
    const project = item.kind === "project" ? projectById.get(item.projectId) : undefined;
    return toEntry(item, project, project ? thumbnailSrc(project) : caseThumbnailSrc(item),
      { text, types: t.az.types, categories: t.categories, statuses: t.statuses, lifecycle: t.lifecycle });
  }), [t, text]);
  const options = useMemo(() => facets(entries), [entries]);

  const { results, words, ranked } = search(entries, filters, language);
  const available = new Set(results.map(entry => entry.letter));
  const technology = technologyOptions(entries, filters, language);
  const shown = filters.letter ? results.filter(entry => entry.letter === filters.letter) : results;
  const groups: [string, AZEntry[]][] = [];
  if (ranked) { if (shown.length) groups.push(["", shown]); }
  else for (const entry of shown) {
    const group = groups[groups.length - 1];
    if (group?.[0] === entry.letter) group[1].push(entry); else groups.push([entry.letter, [entry]]);
  }

  // Filters live in the URL, so a filtered view (and an open entry) can be shared and survives a reload.
  // Changing one keeps the visitor's place; if the results have scrolled out of view, they are brought back.
  const resultsRef = useRef<HTMLDivElement>(null);
  const reveal = useRef(false);
  const update = (changes: Partial<Record<keyof Filters, string | null>>) => {
    reveal.current = true;
    navigate(`${location.pathname}${writeSearch(window.location.search, changes)}`, { replace: true, keepScroll: true });
  };
  useLayoutEffect(() => {
    if (!reveal.current) return;
    reveal.current = false;
    if (resultsRef.current && resultsRef.current.getBoundingClientRect().top < 0) resultsRef.current.scrollIntoView();
  }, [location.search]);

  const selected = entries.find(entry => entry.slug === filters.entry) ?? null;
  const closing = useRef(false);
  useEffect(() => { closing.current = false; }, [filters.entry]);
  const openEntry = (slug: string) => navigate(`${location.pathname}${writeSearch(window.location.search, { entry: slug })}`, { keepScroll: true, state: { azFromList: true } });
  const closeEntry = () => {
    if (closing.current || !new URLSearchParams(window.location.search).has("entry")) return;
    closing.current = true;
    // Opened from the list: go back to it, so Back does not reopen the entry. Opened by direct link: just drop the parameter.
    if (window.history.state?.azFromList) window.history.back();
    else navigate(`${window.location.pathname}${writeSearch(window.location.search, { entry: null })}`, { replace: true, keepScroll: true });
  };

  const activeFilters = [filters.type, filters.category, filters.tech, filters.status, filters.letter].filter(Boolean).length;
  const listSearch = writeSearch(location.search, { entry: null });
  const select = (key: "type" | "category" | "tech" | "status", label: string, all: string, values: { value: string; label: string; count: number }[], empty = false) => (values.length > 0 || empty) && (
    <SelectField label={label} value={filters[key]} disabled={empty} onChange={value => update({ [key]: value || null })}>
      <option value="">{all}</option>
      {values.map(item => <option key={item.value} value={item.value}>{item.label} ({item.count})</option>)}
    </SelectField>
  );

  return (
    <div className="container page az-page">
      <div className="az-intro">
        <h1>{t.az.title}</h1>
        <p className="lead">{t.az.lead}</p>
        <div className="az-intro-meta">
          <strong>{t.az.count(entries.length)}</strong>
          <details className="az-approval">
            <summary><Icon name="info" />{t.az.approvalTitle}</summary>
            <p className="muted small">{t.az.approvalText} <a href={guideHref("showcase-publication-approvals")}>{t.az.approvalLink}</a></p>
          </details>
        </div>
      </div>

      <div className="az-tools">
        <form className="az-search-row" role="search" onSubmit={event => event.preventDefault()}>
          <SearchField label={t.az.search} value={filters.q} placeholder={t.az.placeholder} controls="az-results"
            onChange={value => update({ q: value.trim() ? value : null, ...(value.trim() ? {} : { sort: null }) })} />
          <button type="button" className="button az-filter-toggle" aria-expanded={panelOpen} aria-controls="az-filter-panel" onClick={() => setPanelOpen(open => !open)}>
            <Icon name="filter" />{t.az.filters}{activeFilters > 0 && <span className="az-filter-count">{activeFilters}</span>}
          </button>
        </form>
        <div id="az-filter-panel" className="az-panel" data-open={panelOpen}>
          <div className="az-selects">
            {select("type", t.az.typeFilter, t.az.allTypes, options.types)}
            {select("category", t.az.category, t.az.allCategories, options.categories)}
            {options.technologies.length > 0 && select("tech", t.az.technology, t.az.allTechnologies, technology.all, technology.all.length === 0)}
            {select("status", t.az.status, t.az.allStatuses, options.statuses)}
          </div>
          <nav className="az-rail" aria-label={t.az.letters}>
            <button type="button" className="az-letter all" aria-pressed={!filters.letter} onClick={() => update({ letter: null })}>{t.az.all}</button>
            {[...LETTERS, "#"].filter(value => value !== "#" || available.has("#")).map(value => (
              <button key={value} type="button" className="az-letter" aria-pressed={filters.letter === value} disabled={!available.has(value) && filters.letter !== value}
                aria-label={t.az.jump(value)} onClick={() => update({ letter: filters.letter === value ? null : value })}>{value}</button>
            ))}
          </nav>
          {options.technologies.length > 0 && (
            <div className="az-quick">
              {technology.quick.length > 0 && (
                <div className="chips" role="group" aria-label={t.az.quick}>
                  {technology.quick.map(item => (
                    <button key={item.value} type="button" className="chip" aria-pressed={filters.tech === item.value}
                      onClick={() => update({ tech: filters.tech === item.value ? null : item.value })}>{item.label}<span className="count">{item.count}</span></button>
                  ))}
                </div>
              )}
              <p className="az-coverage">{t.az.coverage(options.withTechnologies, entries.length)}</p>
            </div>
          )}
        </div>
        <div className="az-result-bar">
          {/* The total is already above; this one speaks up once the list is narrowed. */}
          <p className={filters.q || activeFilters > 0 ? "az-count" : "az-count sr-only"} role="status">{t.az.count(shown.length)}</p>
          {words.length > 0 && (
            <Segmented size="sm" label={t.az.sort} value={ranked ? "" : "az"} onChange={value => update({ sort: value || null })}
              options={[{ value: "", label: t.az.bestMatch }, { value: "az", label: t.az.alphabetical }]} />
          )}
          {(filters.q || activeFilters > 0) && <button type="button" className="button quiet small" onClick={() => update(cleared)}>{t.az.clear}</button>}
        </div>
      </div>

      {filters.entry && !selected && <p className="notice" role="status">{t.az.missing}</p>}
      <div id="az-results" className="az-results" ref={resultsRef}>
        {groups.length === 0
          ? <div className="empty"><p>{t.az.none}</p><button type="button" className="button" onClick={() => update(cleared)}>{t.az.clear}</button></div>
          : groups.map(([key, items]) => (
            <section key={key || "ranked"} className="az-drawer" aria-labelledby={`az-${key || "ranked"}`}>
              <header className="az-drawer-head">
                {key ? <h2 id={`az-${key}`} className="az-drawer-letter">{key}</h2> : <h2 id="az-ranked">{t.az.matches}</h2>}
                <span className="az-drawer-count">{t.az.count(items.length)}</span>
              </header>
              <ol className="az-cards">
                {items.map((entry, index) => (
                  <li key={entry.handle}>
                    <AZCard entry={entry} number={key ? `${key}–${String(index + 1).padStart(2, "0")}` : entry.letter} words={words} tech={filters.tech} search={listSearch} onOpen={openEntry} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
      </div>
      <AZDetail entry={selected} onClose={closeEntry} />
    </div>
  );
}
