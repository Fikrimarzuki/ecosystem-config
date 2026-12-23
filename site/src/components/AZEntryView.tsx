// One A–Z entry, as an index card and as the detail drawer. Both render only the AZEntry view model.
import { useEffect, useRef, type MouseEvent } from "react";
import { cardTechnologies, matchRanges, splitBrand, type AZEntry, type LinkType } from "../app/azSearch";
import { useI18n } from "../app/i18n";
import { href, routePaths } from "../app/router";
import { Icon } from "./Icons";

const initials = (title: string) => title.replace(/^FM\s+/, "").split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase();

function Artwork({ entry, eager = false }: { entry: AZEntry; eager?: boolean }) {
  return (
    <div className="art">
      {entry.image
        ? <img src={entry.image} alt="" width={1280} height={720} loading={eager ? "eager" : "lazy"} decoding="async" />
        : <div className="art-fallback" aria-hidden="true"><span>{initials(entry.title)}</span></div>}
    </div>
  );
}

/** Card name: an exact "FM " brand becomes a small monogram; the link's text still reads the official name. */
function CardName({ title, words }: { title: string; words: readonly string[] }) {
  const { brand, name } = splitBrand(title);
  return brand ? <><span className="az-fm">{brand}</span>{" "}<Highlight value={name} words={words} /></> : <Highlight value={title} words={words} />;
}
export function Highlight({ value, words }: { value: string; words: readonly string[] }) {
  const ranges = matchRanges(value, words);
  if (!ranges.length) return <>{value}</>;
  return (
    <>
      {ranges.map(([start, end], index) => (
        <span key={start}>{value.slice(index ? ranges[index - 1][1] : 0, start)}<mark>{value.slice(start, end)}</mark></span>
      ))}
      {value.slice(ranges[ranges.length - 1][1])}
    </>
  );
}

function Badges({ entry }: { entry: AZEntry }) {
  return (
    <>
      <span className="tag">{entry.typeLabel}</span>
      {entry.statusLabel && <span className="status" data-status={entry.status}>{entry.statusLabel}</span>}
      {entry.year && <span className="muted small">{entry.year}</span>}
    </>
  );
}

function useLinkLabel() {
  const { t } = useI18n();
  return (type: LinkType) => type === "app" ? t.registry.openApp : type === "demo" ? t.registry.viewDemo : type === "source" ? t.registry.source : t.registry.visit;
}

export const entryHref = (slug: string, search = "") => {
  const params = new URLSearchParams(search);
  params.set("entry", slug);
  return `${href(routePaths.az)}?${params}`;
};

export function AZCard({ entry, number, words, tech, search, onOpen }: { entry: AZEntry; number: string; words: readonly string[]; tech: string; search: string; onOpen: (slug: string) => void }) {
  const { t } = useI18n();
  const label = useLinkLabel();
  const action = entry.links[0];
  const technologies = cardTechnologies(entry, words, tech);
  const open = (event: MouseEvent) => {
    // Modified clicks keep their browser meaning (open the direct link in a new tab).
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen(entry.slug);
  };
  return (
    <article className="az-card" data-kind={entry.kind} aria-labelledby={`card-${entry.handle}`}>
      <div className="az-card-media">
        <Artwork entry={entry} />
        <span className="az-inspect" aria-hidden="true"><Icon name="arrow" />{t.az.inspect}</span>
      </div>
      <div className="az-card-body">
        <div className="az-card-meta">
          <span className="az-number" aria-hidden="true">{number}</span>
          <Badges entry={entry} />
        </div>
        {/* The title is the card's one detail link; its hit area is stretched over the card, so nothing is nested. */}
        <h3 id={`card-${entry.handle}`} className="az-card-title">
          <a className="az-card-link" href={entryHref(entry.slug, search)} data-entry={entry.slug} aria-haspopup="dialog" onClick={open}><CardName title={entry.title} words={words} /></a>
        </h3>
        {entry.summary
          ? <p className="az-card-summary"><Highlight value={entry.summary} words={words} /></p>
          : <p className="az-card-summary muted">{t.registry.noSummary}</p>}
        {technologies.shown.length > 0 && (
          <ul className="az-chips" aria-label={t.az.technologies}>
            {technologies.shown.map(name => <li key={name}><Highlight value={name} words={words} /></li>)}
            {technologies.more > 0 && <li className="more" aria-label={t.az.more(technologies.more)}>+{technologies.more}</li>}
          </ul>
        )}
        <div className="az-card-actions">
          {action
            ? <a className="button small az-action" href={action.url} rel="noopener" aria-label={`${label(action.type)}: ${entry.title}`}><Icon name={action.type} />{label(action.type)}</a>
            : <span className="az-nolink"><Icon name="none" />{t.az.noLink}</span>}
          <span className="az-cue" aria-hidden="true">{t.az.details}<Icon name="arrow" /></span>
        </div>
      </div>
      <span className="az-brackets" aria-hidden="true" />
    </article>
  );
}

export function AZDetail({ entry, onClose }: { entry: AZEntry | null; onClose: () => void }) {
  const { t } = useI18n();
  const label = useLinkLabel();
  const ref = useRef<HTMLDialogElement>(null);
  const slug = entry?.slug ?? null;
  const last = useRef<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (slug) {
      last.current = slug;
      if (!dialog.open) dialog.showModal();
      dialog.querySelector(".az-detail-body")?.scrollTo(0, 0);
    } else if (dialog.open) {
      dialog.close();
      // Return to the card that opened it (also after the browser's Back button).
      document.querySelector<HTMLElement>(`[data-entry="${last.current}"]`)?.focus({ preventScroll: true });
    }
  }, [slug]);

  return (
    <dialog ref={ref} className="az-detail" aria-labelledby="az-detail-title"
      onCancel={event => { event.preventDefault(); onClose(); }} onClose={onClose}
      onClick={event => { if (event.target === ref.current) onClose(); }}>
      {entry && (
        <div className="az-detail-inner">
          <header className="az-detail-head">
            <p className="az-number">{t.az.entry} · {entry.letter}</p>
            <button type="button" className="icon-button" onClick={onClose} aria-label={t.az.close}><Icon name="close" /></button>
          </header>
          <div className="az-detail-body">
            <h2 id="az-detail-title">{entry.title}</h2>
            <div className="az-card-meta"><Badges entry={entry} /></div>
            <Artwork entry={entry} eager />
            {entry.tagline && <p className="az-detail-tagline">{entry.tagline}</p>}
            <p className={entry.summary ? undefined : "muted"}>{entry.summary || t.registry.noSummary}</p>
            {entry.technologies.length > 0 && (
              <section aria-labelledby="az-detail-tech">
                <h3 id="az-detail-tech" className="az-detail-heading">{t.az.technologies}</h3>
                <ul className="az-chips">{entry.technologies.map(name => <li key={name}>{name}</li>)}</ul>
              </section>
            )}
            <dl className="facts">
              <dt>{t.az.typeFilter}</dt><dd>{entry.typeLabel}</dd>
              {entry.categoryLabel && <><dt>{t.az.category}</dt><dd>{entry.categoryLabel}</dd></>}
              {entry.statusLabel && <><dt>{t.az.status}</dt><dd>{entry.statusLabel}</dd></>}
              {entry.year && <><dt>{t.az.year}</dt><dd>{entry.year}</dd></>}
            </dl>
          </div>
          <footer className="az-detail-actions">
            {entry.links.map((link, index) => (
              <a key={link.url} className={`button${index === 0 ? " primary" : ""}`} href={link.url} rel="noopener">
                <Icon name={link.type} />{label(link.type)}
                {entry.links.filter(other => other.type === link.type).length > 1 && <span className="small">{new URL(link.url).hostname}</span>}
              </a>
            ))}
            {entry.links.length === 0 && <span className="az-nolink"><Icon name="none" />{t.az.noLink}</span>}
            {entry.projectId && <a className="button quiet az-registry" href={`${href(routePaths.registry)}?project=${entry.projectId}`}><Icon name="database" />{t.az.registryRecord}</a>}
          </footer>
        </div>
      )}
    </dialog>
  );
}
