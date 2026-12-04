'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Boxes, Building2, FolderOpen, Layers, Newspaper, Search, SearchX, X } from 'lucide-react';
import { projects, projectSlug } from '@/data/projectsData';
import { INDUSTRIES, PLATFORMS, SERVICES } from './navData';
import NavLink from './NavLink';

type Kind = 'Industry' | 'Service' | 'One Suite' | 'Case Study' | 'Insight';
type Type = 'All' | Kind;
type Entry = { type: Kind; title: string; desc: string; href: string; plain?: boolean };

const KINDS: { type: Kind; heading: string; Icon: typeof Search }[] = [
  { type: 'Industry', heading: 'Industries', Icon: Building2 },
  { type: 'Service', heading: 'Services', Icon: Layers },
  { type: 'One Suite', heading: 'One Suite', Icon: Boxes },
  { type: 'Case Study', heading: 'Case Studies', Icon: FolderOpen },
  { type: 'Insight', heading: 'Insights', Icon: Newspaper },
];
const TYPES: Type[] = ['All', ...KINDS.map((k) => k.type)];

const INDEX: Entry[] = [
  ...INDUSTRIES.map((i) => ({ ...i, type: 'Industry' as const })),
  ...SERVICES.map((i) => ({ ...i, type: 'Service' as const })),
  ...PLATFORMS.map((i) => ({ ...i, type: 'One Suite' as const })),
  ...projects.map((p) => ({ type: 'Case Study' as const, title: p.title, desc: `${p.city}. ${p.description}`, href: `/projects/${projectSlug(p)}` })),
  { type: 'Insight', title: 'Blog & Insights', desc: 'Articles from the Lotus Roots team', href: '/blog' },
];

/** On the "All" tab the long case study list is cut to this many rows, with a button to see the rest. */
const PREVIEW = 4;
/** Keep in step with the closing animation in app/(lr)/header.css. */
const CLOSE_MS = 220;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.map(escape).join('|')})`, 'gi'));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</>;
}

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<Type>('All');
  const [active, setActive] = useState(0);
  const [closing, setClosing] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* play the closing animation, then let the header unmount the dialog */
  const close = useCallback(() => {
    if (timer.current) return;
    setClosing(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(onClose, reduced ? 0 : CLOSE_MS);
  }, [onClose]);

  useEffect(() => () => { clearTimeout(timer.current); timer.current = undefined; }, []);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab' || !box.current) return;
      const items = box.current.querySelectorAll<HTMLElement>('input,button,a[href]');
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [close]);

  const words = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const matches = useMemo(() => INDEX.filter((e) => {
    const text = `${e.title} ${e.desc}`.toLowerCase();
    return words.every((w) => text.includes(w));
  }), [words]);

  const count = (t: Type) => (t === 'All' ? matches.length : matches.filter((e) => e.type === t).length);

  /* visible rows, grouped by kind; `at` is each row's position for arrow-key selection */
  let at = 0;
  const groups = KINDS.filter((k) => type === 'All' || type === k.type)
    .map((k) => {
      const all = matches.filter((e) => e.type === k.type);
      const rows = (type === 'All' && k.type === 'Case Study' ? all.slice(0, PREVIEW) : all)
        .map((entry) => ({ entry, at: at++ }));
      return { ...k, rows, total: all.length };
    })
    .filter((g) => g.rows.length);
  const shown = at;

  useEffect(() => { setActive(0); list.current?.scrollTo({ top: 0 }); }, [query, type]);

  const onKeys = (e: React.KeyboardEvent) => {
    if (!shown) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (active + (e.key === 'ArrowDown' ? 1 : shown - 1)) % shown;
      setActive(next);
      list.current?.querySelector(`[data-at="${next}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      list.current?.querySelector<HTMLAnchorElement>(`[data-at="${active}"] a`)?.click();
    }
  };

  return (
    <div className={`search${closing ? ' closing' : ''}`} data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="search-box" role="dialog" aria-modal="true" aria-label="Search the site" ref={box}>
        <div className="search-top">
          <div className="search-field">
            <Search aria-hidden="true" />
            <input ref={input} autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeys} placeholder="Search services, projects..." aria-label="Search" autoComplete="off" spellCheck={false} enterKeyHint="search" />
            {query && <button type="button" className="search-clear" onClick={() => { setQuery(''); input.current?.focus(); }}>Clear</button>}
          </div>
          <button type="button" className="search-close" onClick={close} aria-label="Close search"><X aria-hidden="true" /></button>
        </div>

        <div className="search-tabs" role="group" aria-label="Filter results">
          {TYPES.map((t) => (
            <button type="button" key={t} aria-pressed={type === t} onClick={() => setType(t)}>{t}<span>{count(t)}</span></button>
          ))}
        </div>

        <div className="search-list" ref={list}>
          {groups.map(({ type: kind, heading, Icon, rows, total }) => (
            <section key={kind} aria-label={heading}>
              <h2>{heading}</h2>
              <ul>
                {rows.map(({ entry: r, at: i }) => (
                  <li key={`${r.title}-${r.href}`} data-at={i} className={i === active ? 'on' : undefined} onMouseMove={() => i !== active && setActive(i)}>
                    <NavLink item={r} onClick={close}>
                      <i aria-hidden="true"><Icon /></i>
                      <span><strong><Highlight text={r.title} words={words} /></strong><small><Highlight text={r.desc} words={words} /></small></span>
                      <ArrowRight className="go" aria-hidden="true" />
                    </NavLink>
                  </li>
                ))}
              </ul>
              {total > rows.length && (
                <button type="button" className="search-more" onClick={() => setType(kind)}>View all {total} {heading.toLowerCase()}</button>
              )}
            </section>
          ))}
          {!shown && (
            <div className="search-empty">
              <i aria-hidden="true"><SearchX /></i>
              <strong>No results{query && <> for &ldquo;{query}&rdquo;</>}</strong>
              <p>Try a different word, or <NavLink item={{ href: '/contact' }} onClick={close}>ask our team</NavLink>.</p>
            </div>
          )}
        </div>

        <div className="search-foot">
          <span role="status">{count(type)} {count(type) === 1 ? 'result' : 'results'}</span>
          <span className="keys" aria-hidden="true"><kbd>&uarr;</kbd><kbd>&darr;</kbd> to move <kbd>Enter</kbd> to open <kbd>Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
