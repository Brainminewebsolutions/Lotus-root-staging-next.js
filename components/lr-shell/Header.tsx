'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, Globe, Menu, Search, X } from 'lucide-react';
import NavLink from './NavLink';
import SearchDialog from './SearchDialog';
import { CAREERS_HREF, COMPANY, INDUSTRIES, PLATFORMS, REGIONS, SERVICES, type NavItem } from './navData';

const MENUS = [
  { key: 'what', label: 'What We Do' },
  { key: 'suite', label: 'One Suite' },
  { key: 'who', label: 'Who We Are' },
] as const;
type Key = (typeof MENUS)[number]['key'] | 'region';

function Rows({ items, close, arrow }: { items: NavItem[]; close: () => void; arrow?: boolean }) {
  return (
    <>
      {items.map((i) => (
        <NavLink key={i.title} item={i} className="mega-row" onClick={close}>
          <span><strong>{i.title}</strong><small>{i.desc}</small></span>
          {arrow && <ArrowRight aria-hidden="true" />}
        </NavLink>
      ))}
    </>
  );
}

const Header = () => {
  const pathname = usePathname();
  const [menu, setMenu] = useState<Key | null>(null);
  const [mobile, setMobile] = useState(false);
  const [searching, setSearching] = useState(false);
  const [region, setRegion] = useState('Global');
  const root = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoveredAt = useRef(0);

  const stop = () => clearTimeout(timer.current);
  const close = useCallback(() => { clearTimeout(timer.current); setMenu(null); setMobile(false); }, []);
  const closeSearch = useCallback(() => setSearching(false), []);

  /* Mouse only: touch devices open menus by tapping. */
  const hover = (key: Key | null) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    stop();
    timer.current = setTimeout(() => { hoveredAt.current = Date.now(); setMenu(key); }, menu ? 60 : 110);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    stop();
    timer.current = setTimeout(() => setMenu(null), 200);
  };
  const toggle = (key: Key) => (e: React.MouseEvent) => {
    stop();
    const justHovered = menu === key && Date.now() - hoveredAt.current < 500;
    const next = menu === key && !justHovered ? null : key;
    setMenu(next);
    /* keyboard activation: move into the panel that just opened */
    if (next && e.detail === 0) {
      setTimeout(() => root.current?.querySelector<HTMLElement>(`#menu-${next} a, #menu-${next} button`)?.focus(), 60);
    }
  };

  useEffect(() => { close(); setSearching(false); }, [pathname, close]);
  useEffect(() => { setRegion(localStorage.getItem('lr-region') || 'Global'); return stop; }, []);

  useEffect(() => {
    if (!menu && !mobile) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (menu) root.current?.querySelector<HTMLElement>(`[aria-controls="menu-${menu}"]`)?.focus();
      close();
    };
    const outside = (e: Event) => { if (!root.current?.contains(e.target as Node)) close(); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [menu, mobile, close]);

  const pick = (r: string) => { setRegion(r); localStorage.setItem('lr-region', r); close(); };

  const trigger = (key: Key, label: string, icon?: React.ReactNode) => (
    <button type="button" className="hd-item" aria-expanded={menu === key} aria-controls={`menu-${key}`} onClick={toggle(key)}>
      {icon}{label}<ChevronDown className="chev" aria-hidden="true" />
    </button>
  );

  const panel = (key: Key) => ({ id: `menu-${key}`, className: `mega mega-${key}${menu === key ? ' open' : ''}`, 'data-lenis-prevent': true, onPointerEnter: stop });

  return (
    <>
      <header className="bar" ref={root} onPointerLeave={leave}>
        <div className="bar-row">
          <Link className="brand" href="/" aria-label="Lotus Roots Technologies, home" onPointerEnter={hover(null)} onClick={close}>
            <Image src="/LRT-logo.webp" alt="" width={32} height={32} className="brand-logo" priority />
            <b>Lotus Roots</b>
          </Link>

          <nav className="nav" aria-label="Main">
            {MENUS.map((m) => <div key={m.key} onPointerEnter={hover(m.key)}>{trigger(m.key, m.label)}</div>)}
            <Link className="hd-item" href={CAREERS_HREF} onPointerEnter={hover(null)} onClick={close}>Careers</Link>
          </nav>

          <div className="bar-end">
            <button type="button" className="hd-item hd-search" aria-label="Search" onPointerEnter={hover(null)} onClick={() => { close(); setSearching(true); }}>
              <Search aria-hidden="true" /><span>Search</span>
            </button>
            <div className="region" onPointerEnter={hover('region')}>
              {trigger('region', region, <Globe aria-hidden="true" />)}
              <div {...panel('region')}>
                <p>Operating Theater</p>
                {REGIONS.map((r) => (
                  <button type="button" key={r} aria-pressed={region === r} onClick={() => pick(r)}>
                    {r}{region === r && <small>Active</small>}
                  </button>
                ))}
              </div>
            </div>
            <Link className="hd-cta" href="/contact" onPointerEnter={hover(null)} onClick={close}>Contact Us</Link>
            <button className="hd-item menu-btn" type="button" aria-expanded={mobile} aria-controls="menu" aria-label={mobile ? 'Close menu' : 'Open menu'} onClick={() => { setMenu(null); setMobile((v) => !v); }}>
              {mobile ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div {...panel('what')}>
          <div className="mega-grid what-grid">
            <section>
              <p className="mega-label">Industries</p>
              <Rows items={INDUSTRIES} close={close} arrow />
            </section>
            <section>
              <p className="mega-label">Services</p>
              <div className="two"><Rows items={SERVICES} close={close} /></div>
            </section>
          </div>
        </div>

        <div {...panel('suite')}>
          <p className="mega-label">Proprietary Enterprise Platforms</p>
          <p className="mega-intro">Purpose-built SaaS platforms differentiating LRT execution across clinical, BIM, facade, and global workforce operations.</p>
          <div className="cards">
            {PLATFORMS.map((p) => (
              <NavLink key={p.title} item={p} className="plat" onClick={close}>
                <strong>{p.title}</strong>
                <small>{p.tag}</small>
                <span>{p.desc}</span>
                <b>Explore Platform <ArrowRight aria-hidden="true" /></b>
              </NavLink>
            ))}
          </div>
        </div>

        <div {...panel('who')}>
          <div className="mega-grid who-grid">
            <section>
              <p className="mega-label">Corporate Authority</p>
              <p className="who-title">Multidisciplinary consulting, engineering, and proprietary software across four regions.</p>
              <p className="mega-intro">Operating seamlessly across the United Kingdom, United States, Middle East, and India to deliver enterprise-grade programs.</p>
              <Link className="who-more" href="/#about" onClick={close}>Explore About Us <ArrowRight aria-hidden="true" /></Link>
            </section>
            <div className="two"><Rows items={COMPANY} close={close} arrow /></div>
          </div>
        </div>

        <nav className={`mnav${mobile ? ' open' : ''}`} id="menu" aria-label="Mobile" data-lenis-prevent>
          {([['What We Do', [...INDUSTRIES, ...SERVICES]], ['One Suite', PLATFORMS], ['Who We Are', COMPANY]] as [string, NavItem[]][]).map(([label, items]) => (
            <details key={label} name="mnav">
              <summary>{label}<ChevronDown className="chev" aria-hidden="true" /></summary>
              {items.map((i) => <NavLink key={i.title} item={i} onClick={close}>{i.title}</NavLink>)}
            </details>
          ))}
          <Link href={CAREERS_HREF} onClick={close}>Careers</Link>
          <div className="mnav-regions" role="group" aria-label="Operating Theater">
            {REGIONS.map((r) => <button type="button" key={r} aria-pressed={region === r} onClick={() => pick(r)}>{r}</button>)}
          </div>
          <Link className="hd-cta" href="/contact" onClick={close}>Contact Us</Link>
        </nav>
      </header>
      <div className={`hd-shade${menu && menu !== 'region' ? ' on' : ''}`} aria-hidden="true" />
      {searching && <SearchDialog onClose={closeSearch} />}
    </>
  );
};

export default Header;
