import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { api } from "../../api/client";
import { icon } from "../../lib/icons";
import { Button } from "../ui";

/**
 * Palette pulled directly from simatrix_logo_only.png:
 *   --logo-blue    #1E8FE0  (left cap)
 *   --logo-indigo  #241C6B  (the crossover, darkest point)
 *   --logo-violet  #000000  (right cap)
 *   --logo-magenta #C026D3  (the dissolving pixels)
 * These replace the old generic brand-400/600/700 scale in this file so the
 * navbar reads as an extension of the mark, not a separate design system.
 */

const ABOUT_LINKS = [
  { label: "Academy Overview", to: "/about", icon: "ti-building-community" },
  { label: "Mission & Vision", to: "/about/mission", icon: "ti-target" },
  { label: "Our Pillars", to: "/about/pillars", icon: "ti-columns" },
  { label: "Awards", to: "/awards", icon: "ti-award" },
  { label: "Gallery", to: "/gallery", icon: "ti-photo" },
];

const SUPPORT_LINKS = [
  { label: "Placement Training", to: "/placement", icon: "ti-briefcase" },
  { label: "Career Guidance", to: "/career-guidance", icon: "ti-compass" },
  { label: "Book Appointment", to: "/appointment", icon: "ti-calendar-event" },
  { label: "Help Center", to: "/help-center", icon: "ti-help-circle" },
  { label: "Blog", to: "/blog", icon: "ti-news" },
  { label: "Student Reviews", to: "/reviews", icon: "ti-star" },
  { label: "Interview Resources", to: "/interview-resources", icon: "ti-file-text" },
];

// The logo dissolves into these squares as it exits right. Reuse that exact
// idea as a hover/active "trail" under nav items instead of a plain bar.
function PixelTrail({ active }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute -bottom-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent-gold transition-all duration-300 ${
        active ? "opacity-100 scale-100" : "opacity-0 scale-50 group-hover:opacity-75 group-hover:scale-100"
      }`}
    />
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [categories, setCategories] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    api.getSite().then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggle = (name) => setOpenMenu((m) => (m === name ? null : name));

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-bg-surface-elevated/90 border-b border-border-default shadow-lg shadow-black/10 backdrop-blur-md"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div
        ref={navRef}
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6"
      >
        <Link to="/" className="group flex items-center gap-2.5">
          <img
            src="/simatrix_logo_only.svg"
            alt="Simatrix Academy Logo"
            className="h-9 w-auto transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-lg font-extrabold tracking-tight text-text-primary">
            Simatrix Academy
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <TopLink to="/" label="Home" />

          <Dropdown label="About" open={openMenu === "about"} onToggle={() => toggle("about")}>
            <div className="w-64 p-2">
              {ABOUT_LINKS.map((l) => (
                <MenuItem key={l.to} {...l} onClick={() => setOpenMenu(null)} />
              ))}
            </div>
          </Dropdown>

          <Dropdown label="Courses" wide open={openMenu === "courses"} onToggle={() => toggle("courses")}>
            <div className="grid w-[34rem] grid-cols-2 gap-1 p-3">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/courses?category=${c.slug}`}
                  onClick={() => setOpenMenu(null)}
                  className="group flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-text-muted transition-colors hover:bg-bg-surface-elevated hover:text-brand-primary"
                >
                  <span
                    className="grid h-8 w-8 place-items-center rounded-[var(--radius-md)] text-brand-primary bg-bg-surface border border-border-default transition-transform group-hover:scale-105"
                  >
                    <i className={icon(c.icon)} />
                  </span>
                  <span>
                    {c.name}
                    <span className="block text-xs text-text-muted">{(c.courses || []).length} courses</span>
                  </span>
                </Link>
              ))}
              <Link
                to="/courses"
                onClick={() => setOpenMenu(null)}
                className="col-span-2 mt-1 flex items-center justify-center gap-1 rounded-[var(--radius-md)] bg-gradient-to-r from-brand-primary to-brand-indigo px-3 py-2.5 text-sm font-semibold text-text-primary shadow-sm hover:brightness-110 transition"
              >
                View all courses <i className="ti ti-arrow-right" />
              </Link>
            </div>
          </Dropdown>

          <Dropdown label="Support" open={openMenu === "support"} onToggle={() => toggle("support")}>
            <div className="w-64 p-2">
              {SUPPORT_LINKS.map((l) => (
                <MenuItem key={l.to} {...l} onClick={() => setOpenMenu(null)} />
              ))}
            </div>
          </Dropdown>

          <TopLink to="/contact" label="Contact" />
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button
            as={Link}
            to="/contact"
            variant="accent"
            size="sm"
          >
            Enquire Now
          </Button>
        </div>

        <button
          className="grid h-11 w-11 place-items-center rounded-lg text-text-primary transition-colors hover:bg-bg-surface-elevated lg:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <i className={`ti text-xl ${mobileOpen ? "ti-x" : "ti-menu-2"}`} />
        </button>
      </div>

      {mobileOpen && (
        <MobileMenu categories={categories} onClose={() => setMobileOpen(false)} />
      )}
    </header>
  );
}

function TopLink({ to, label }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `group relative rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors ${
          isActive ? "text-brand-primary" : "text-text-muted hover:text-brand-primary"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {label}
          <PixelTrail active={isActive} />
        </>
      )}
    </NavLink>
  );
}

function Dropdown({ label, open, onToggle, children }) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`group relative flex items-center gap-1 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors ${
          open ? "text-brand-primary" : "text-text-muted hover:text-brand-primary"
        }`}
      >
        {label}
        <i className={`ti ti-chevron-down text-xs transition ${open ? "rotate-180" : ""}`} />
        <PixelTrail active={open} />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-2 overflow-hidden rounded-[var(--radius-xl)] bg-bg-surface border border-border-default shadow-2xl animate-[fadeIn_var(--duration-micro)_ease-out]">
          {children}
        </div>
      )}
    </div>
  );
}

function MenuItem({ to, label, icon: ic, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-text-muted transition-colors hover:bg-bg-surface-elevated hover:text-text-primary"
    >
      <span
        className="grid h-7 w-7 place-items-center rounded-[var(--radius-sm)] text-brand-primary bg-bg-surface border border-border-default group-hover:bg-brand-primary group-hover:text-text-primary group-hover:border-brand-primary transition-all duration-200"
      >
        <i className={`ti ${ic} text-base`} />
      </span>
      {label}
    </Link>
  );
}

function MobileMenu({ categories, onClose }) {
  const [section, setSection] = useState(null);
  const toggle = (s) => setSection((x) => (x === s ? null : s));

  return (
    <div className="relative max-h-[80vh] overflow-y-auto bg-bg-surface border-t border-border-default lg:hidden">
      <div className="h-px bg-border-default" />
      <nav className="flex flex-col px-4 py-3">
        <MLink to="/" label="Home" onClose={onClose} />

        <MGroup label="About" open={section === "about"} onToggle={() => toggle("about")}>
          {ABOUT_LINKS.map((l) => <MLink key={l.to} {...l} sub onClose={onClose} />)}
        </MGroup>

        <MGroup label="Courses" open={section === "courses"} onToggle={() => toggle("courses")}>
          {categories.map((c) => (
            <MLink key={c.id} to={`/courses?category=${c.slug}`} label={c.name} sub onClose={onClose} />
          ))}
          <MLink to="/courses" label="View all courses" sub onClose={onClose} />
        </MGroup>

        <MGroup label="Support" open={section === "support"} onToggle={() => toggle("support")}>
          {SUPPORT_LINKS.map((l) => <MLink key={l.to} {...l} sub onClose={onClose} />)}
        </MGroup>

        <MLink to="/branches" label="Branches" onClose={onClose} />
        <MLink to="/contact" label="Contact" onClose={onClose} />
        <Button
          as={Link}
          to="/contact"
          variant="accent"
          className="mt-3 w-full"
          onClick={onClose}
        >
          Enquire Now
        </Button>
      </nav>
    </div>
  );
}

function MGroup({ label, open, onToggle, children }) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-bg-surface-elevated"
      >
        {label}
        <i className={`ti ti-chevron-down text-xs transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="ml-3 border-l-2 border-brand-primary/20 pl-2">
          {children}
        </div>
      )}
    </div>
  );
}

function MLink({ to, label, sub, onClose }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onClose}
      className={({ isActive }) =>
        `block rounded-[var(--radius-md)] px-3 py-2.5 ${sub ? "text-sm" : "text-sm font-medium"} transition-colors ${
          isActive ? "text-brand-primary bg-brand-primary/5" : "text-text-muted hover:bg-bg-surface-elevated hover:text-text-primary"
        }`
      }
    >
      {label}
    </NavLink>
  );
}