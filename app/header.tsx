import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { groups, services, site, workLabel } from "./content";
import { Link, NavLink } from "./link";

export const pages = [
  { to: "/how-we-work", label: "How we work" },
  { to: "/our-work", label: workLabel },
  { to: "/about-us", label: "About us" },
];

/** Both menus are native popovers: Escape, a click elsewhere and browsers without scripts need no code here. */
const closeAfterChoice = (e: React.MouseEvent<HTMLElement>) => {
  if ((e.target as Element).closest("a")) e.currentTarget.hidePopover();
};

function ServiceGroups({ onPoint }: { onPoint?: (slug: string) => void }) {
  return groups.map((g) => (
    <div key={g.name}>
      <p className="group">{g.name}</p>
      <ul>
        {services.filter((s) => s.group === g.name).map((s) => (
          <li key={s.slug}>
            <NavLink to={`/services/${s.slug}`} onPointerEnter={() => onPoint?.(s.slug)} onFocus={() => onPoint?.(s.slug)}>
              <strong>{s.name}</strong>
              <span>{s.problem}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  ));
}

function ServicesMenu() {
  const { pathname } = useLocation();
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const byMouse = useRef(false); // opened by pointing: the click that often follows must not close it again
  const [pointed, setPointed] = useState<string>();
  const shown = pointed ?? services.find((s) => pathname === `/services/${s.slug}`)?.slug ?? services[0].slug;

  const later = (ms: number, act: (p: HTMLDivElement) => void) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => panel.current && act(panel.current), ms);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        later(90, (p) => {
          if (p.matches(":popover-open")) return;
          byMouse.current = true;
          p.showPopover();
        });
      }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") later(250, (p) => p.hidePopover()); }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) panel.current?.hidePopover(); }}
    >
      <button
        type="button"
        className="nav-link"
        popoverTarget="services-menu"
        aria-current={pathname.startsWith("/services") || undefined}
        onClick={(e) => {
          if (byMouse.current) e.preventDefault();
          byMouse.current = false;
        }}
      >
        Services
      </button>
      <div
        id="services-menu"
        className="menu"
        popover="auto"
        ref={panel}
        onClick={closeAfterChoice}
        onToggle={(e) => {
          if (e.newState === "open") return;
          byMouse.current = false;
          setPointed(undefined);
        }}
      >
        <ServiceGroups onPoint={setPointed} />
        <div className="menu-side">
          <div className="menu-pictures">
            {services.map((s) => <img key={s.slug} src={s.photo.replace(".webp", "-small.webp")} data-shown={s.slug === shown || undefined} alt="" loading="lazy" width="640" height="400" />)}
          </div>
          <Link to="/services">See all services</Link>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(scrollY > 16);
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <Link to="/" className="logo">
        <img src="/brand/logo-full-colour.svg" width="1200" height="300" alt="Chandika Innov home" />
        <img src="/brand/logo-white.svg" width="1200" height="300" alt="" />
      </Link>
      <nav className="nav-wide" aria-label="Main">
        <ServicesMenu />
        {pages.map((p) => <NavLink key={p.to} to={p.to} className="nav-link">{p.label}</NavLink>)}
        <NavLink to="/contacts" className="button">Contact us</NavLink>
      </nav>
      <div className="nav-small">
        <button type="button" popoverTarget="phone-menu"><span>Menu</span><span>Close</span></button>
        <nav id="phone-menu" className="menu" popover="auto" aria-label="Main" onClick={closeAfterChoice}>
          <details>
            <summary>Services</summary>
            <ServiceGroups />
            <Link to="/services">See all services</Link>
          </details>
          {pages.map((p) => <NavLink key={p.to} to={p.to}>{p.label}</NavLink>)}
          <NavLink to="/contacts" className="button">Contact us</NavLink>
          <p>
            <a href={site.phoneHref}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        </nav>
      </div>
    </header>
  );
}
