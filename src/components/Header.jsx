import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import navigationConfig, { utilityLinks } from "../config/navigationConfig";
import siteConfig from "../config/siteConfig";
import { getLatestInCategories } from "../config/blogData";
import LazyImage from "./LazyImage";
import { CategoryLabel } from "./BlogCard";
import {
  SearchIcon, MenuIcon, CloseIcon, ChevronDownIcon, ArrowRightIcon,
  FacebookIcon, InstagramIcon,
} from "./Icons";

const SearchDialog = lazy(() => import("./SearchDialog"));

const socials = [
  { label: "Facebook", href: siteConfig.social.facebook, Icon: FacebookIcon },
  { label: "Instagram", href: siteConfig.social.instagram, Icon: InstagramIcon },
];

function isActive(item, pathname) {
  if (pathname === item.path || pathname.startsWith(`${item.path}/`)) return true;
  return item.children.some((c) => pathname === c.path || pathname.startsWith(`${c.path}/`));
}

function MegaMenu({ item, open, onNavigate, align }) {
  const [latest] = getLatestInCategories(item.children.map((c) => c.id), 1);
  const position = {
    start: "left-0",
    end: "right-0",
    center: "left-1/2 -translate-x-1/2",
  }[align];
  return (
    <div
      className={`absolute top-full z-50 w-[640px] pt-3 transition-[opacity,visibility,margin] duration-200 ${position} ${
        open ? "visible mt-0 opacity-100" : "invisible -mt-1 opacity-0"
      }`}
    >
      <div className="grid grid-cols-[1fr_15rem] overflow-hidden rounded-2xl bg-white shadow-2xl shadow-ink-950/15 ring-1 ring-ink-950/5">
        <div className="p-3">
          {item.id !== "more" && (
            <Link to={item.path} onClick={onNavigate} className="group mb-1 flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-ink-50">
              <span>
                <span className="block font-display text-sm font-bold text-ink-950">All {item.label}</span>
                <span className="block text-xs text-ink-500">{item.tagline}</span>
              </span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
          <div className="grid grid-cols-2 gap-1">
            {item.children.map((child) => (
              <Link key={child.id} to={child.path} onClick={onNavigate} className="rounded-xl px-4 py-3 transition-colors hover:bg-brand-50">
                <span className="block text-sm font-semibold text-ink-900">{child.label}</span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-500">{child.description}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="bg-ink-50 p-4">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-400">Latest in {item.label}</p>
          {latest ? (
            <Link to={`/post/${latest.slug}`} onClick={onNavigate} className="group mt-3 block">
              <LazyImage src={latest.featuredImage} alt={latest.featuredImageAlt} className="aspect-[16/10] w-full rounded-lg" imgClassName="transition-transform duration-500 group-hover:scale-105" />
              <div className="mt-3"><CategoryLabel category={latest.category} /></div>
              <p className="mt-1 line-clamp-3 font-display text-sm font-bold leading-snug text-ink-950 group-hover:text-brand-700">{latest.title}</p>
            </Link>
          ) : (
            <p className="mt-3 text-xs text-ink-500">New stories are on their way.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef(null);

  // Close menus on navigation
  useEffect(() => {
    setMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ctrl/Cmd+K or "/" opens search; Escape closes menus
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [mobileOpen]);

  const openMenu = (id) => { clearTimeout(closeTimer.current); setMenu(id); };
  const closeMenuSoon = () => { closeTimer.current = setTimeout(() => setMenu(null), 120); };

  return (
    <>
      {/* Utility bar */}
      <div className="hidden bg-ink-950 text-white lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <p className="text-white/60">{siteConfig.tagline}</p>
          <div className="flex items-center gap-5">
            {utilityLinks.map((l) => (
              <Link key={l.path} to={l.path} className="text-white/70 transition-colors hover:text-white">{l.label}</Link>
            ))}
            <span className="h-3.5 w-px bg-white/15" aria-hidden />
            {socials.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-white/60 transition-colors hover:text-white">
                <Icon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-50 border-b bg-white/90 backdrop-blur-xl transition-shadow ${scrolled ? "border-ink-100 shadow-[0_8px_30px_-12px_rgba(8,13,28,0.18)]" : "border-ink-100/70"}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
          <Link to="/" className="shrink-0" aria-label={`${siteConfig.name} home`}>
            <img src={siteConfig.logo} alt={siteConfig.logoAlt} width="160" height="32" className="h-7 w-auto sm:h-8" />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden flex-1 items-center justify-center lg:flex" aria-label="Main">
            <ul className="flex items-center gap-0.5">
              {navigationConfig.map((item, i) => {
                const align = i === 0 ? "start" : i === navigationConfig.length - 1 ? "end" : "center";
                const active = isActive(item, pathname);
                const base = `relative flex items-center gap-1 rounded-full px-3.5 py-2 text-[0.9rem] font-semibold transition-colors ${
                  active ? "text-brand-700" : "text-ink-700 hover:text-ink-950"
                }`;
                const underline = <span className={`absolute inset-x-3.5 -bottom-[1.15rem] h-0.5 rounded-full bg-brand-600 transition-opacity ${active ? "opacity-100" : "opacity-0"}`} aria-hidden />;
                return item.hasDropdown ? (
                  <li key={item.id} className="relative" onMouseEnter={() => openMenu(item.id)} onMouseLeave={closeMenuSoon}>
                    <button
                      type="button"
                      className={`${base} ${menu === item.id ? "bg-ink-50" : ""}`}
                      aria-expanded={menu === item.id}
                      aria-haspopup="true"
                      onClick={() => setMenu((m) => (m === item.id ? null : item.id))}
                    >
                      {item.label}
                      <ChevronDownIcon className={`h-4 w-4 transition-transform ${menu === item.id ? "rotate-180" : ""}`} />
                      {underline}
                    </button>
                    <MegaMenu item={item} align={align} open={menu === item.id} onNavigate={() => setMenu(null)} />
                  </li>
                ) : (
                  <li key={item.id}>
                    <NavLink to={item.path} className={`${base} hover:bg-ink-50`}>
                      {item.label}
                      {underline}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-3 rounded-full border border-ink-100 bg-ink-50/70 py-2 pl-3.5 pr-2 text-sm text-ink-500 transition-colors hover:border-ink-200 hover:text-ink-800 sm:flex"
            >
              <SearchIcon className="h-4 w-4" />
              <span className="lg:hidden xl:inline">Search</span>
              <kbd className="hidden rounded-md border border-ink-200 bg-white px-1.5 py-0.5 font-sans text-[0.65rem] font-semibold text-ink-400 xl:inline">Ctrl K</kbd>
            </button>
            <button type="button" onClick={() => setSearchOpen(true)} className="rounded-full p-2.5 text-ink-700 hover:bg-ink-50 sm:hidden" aria-label="Search">
              <SearchIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-full p-2.5 text-ink-800 hover:bg-ink-50 lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <MenuIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div id="mobile-menu" className={`fixed inset-0 z-[60] lg:hidden ${mobileOpen ? "visible" : "invisible"}`} aria-hidden={!mobileOpen}>
        <div className={`absolute inset-0 bg-ink-950/50 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMobileOpen(false)} />
        <div className={`absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="flex h-16 items-center justify-between border-b border-ink-100 px-5">
            <img src={siteConfig.logo} alt={siteConfig.logoAlt} className="h-7 w-auto" />
            <button type="button" onClick={() => setMobileOpen(false)} className="rounded-full p-2 text-ink-700 hover:bg-ink-50" aria-label="Close menu">
              <CloseIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <button
              type="button"
              onClick={() => { setMobileOpen(false); setSearchOpen(true); }}
              className="mb-4 flex w-full items-center gap-3 rounded-xl border border-ink-100 bg-ink-50 px-4 py-3 text-sm text-ink-500"
            >
              <SearchIcon className="h-4 w-4" /> Search articles
            </button>

            <ul className="space-y-0.5">
              <li>
                <Link to="/" className="block rounded-xl px-4 py-3 font-display text-base font-bold text-ink-950 hover:bg-ink-50">Home</Link>
              </li>
              {navigationConfig.map((item) =>
                item.hasDropdown ? (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setMobileSection((s) => (s === item.id ? null : item.id))}
                      className="flex w-full items-center justify-between rounded-xl px-4 py-3 font-display text-base font-bold text-ink-950 hover:bg-ink-50"
                      aria-expanded={mobileSection === item.id}
                    >
                      {item.label}
                      <ChevronDownIcon className={`h-5 w-5 text-ink-400 transition-transform ${mobileSection === item.id ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`grid transition-all duration-300 ${mobileSection === item.id ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <ul className="overflow-hidden">
                        {item.id !== "more" && (
                          <li>
                            <Link to={item.path} className="ml-4 block border-l-2 border-brand-500 py-2.5 pl-4 text-sm font-semibold text-brand-700">All {item.label}</Link>
                          </li>
                        )}
                        {item.children.map((child) => (
                          <li key={child.id}>
                            <Link to={child.path} className="ml-4 block border-l-2 border-ink-100 py-2.5 pl-4 text-sm font-medium text-ink-700 hover:border-brand-300 hover:text-brand-700">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.id}>
                    <Link to={item.path} className="block rounded-xl px-4 py-3 font-display text-base font-bold text-ink-950 hover:bg-ink-50">{item.label}</Link>
                  </li>
                )
              )}
            </ul>

            <div className="mt-6 border-t border-ink-100 px-4 pt-5">
              <div className="grid grid-cols-2 gap-y-3">
                {utilityLinks.map((l) => (
                  <Link key={l.path} to={l.path} className="text-sm font-medium text-ink-600 hover:text-brand-700">{l.label}</Link>
                ))}
              </div>
              <div className="mt-6 flex gap-3">
                {socials.map(({ label, href, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-50 text-ink-700 hover:bg-brand-50 hover:text-brand-700">
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {searchOpen && (
        <Suspense fallback={null}>
          <SearchDialog onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
