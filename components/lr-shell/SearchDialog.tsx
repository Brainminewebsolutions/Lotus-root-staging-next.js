'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { projects, projectSlug } from '@/data/projectsData';
import { INDUSTRIES, PLATFORMS, SERVICES } from './navData';
import NavLink from './NavLink';

const TYPES = ['All', 'Industry', 'Service', 'One Suite', 'Case Study', 'Insight'] as const;
type Type = (typeof TYPES)[number];
type Entry = { type: Exclude<Type, 'All'>; title: string; desc: string; href: string; plain?: boolean };

const INDEX: Entry[] = [
  ...INDUSTRIES.map((i) => ({ ...i, type: 'Industry' as const })),
  ...SERVICES.map((i) => ({ ...i, type: 'Service' as const })),
  ...PLATFORMS.map((i) => ({ ...i, type: 'One Suite' as const })),
  ...projects.map((p) => ({ type: 'Case Study' as const, title: p.title, desc: `${p.city}. ${p.description}`, href: `/projects/${projectSlug(p)}` })),
  { type: 'Insight', title: 'Blog & Insights', desc: 'Articles from the Lotus Roots team', href: '/blog' },
];

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<Type>('All');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key !== 'Tab' || !box.current) return;
      const items = box.current.querySelectorAll<HTMLElement>('input,button,a[href]');
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      document.documentElement.style.overflow = overflow;
      previous?.focus();
    };
  }, [onClose]);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return INDEX.filter((e) => {
      if (type !== 'All' && e.type !== type) return false;
      const text = `${e.title} ${e.desc}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [query, type]);

  return (
    <div className="search" data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-box" role="dialog" aria-modal="true" aria-label="Search the site" ref={box}>
        <div className="search-top">
          <Search className="lc" aria-hidden="true" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Industries, Services, One Suite, Case Studies, or Insights..." aria-label="Search" />
          <button type="button" onClick={onClose} aria-label="Close search"><X className="lc" aria-hidden="true" /></button>
        </div>
        <div className="search-tabs">
          {TYPES.map((t) => <button type="button" key={t} aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}
        </div>
        <ul className="search-list">
          {results.map((r) => (
            <li key={`${r.type}-${r.title}-${r.href}`}>
              <NavLink item={r} onClick={onClose}>
                <span><em>{r.type}</em><strong>{r.title}</strong><small>{r.desc}</small></span>
                <ArrowRight className="lc" aria-hidden="true" />
              </NavLink>
            </li>
          ))}
          {!results.length && <li className="search-empty">No results for &ldquo;{query}&rdquo;.</li>}
        </ul>
      </div>
    </div>
  );
}
