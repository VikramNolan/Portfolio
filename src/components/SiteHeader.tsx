"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Menu, Moon, Sun, X } from "lucide-react";
import { navLinks, profile } from "@/lib/content";
import { lockScroll, scrollToSection, scrollToY } from "@/lib/scroll";
import { getTheme, THEME_EVENT, toggleTheme, type Theme } from "@/lib/theme";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";

function LocalClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const tick = () => setTime(formatter.format(new Date()).toUpperCase());
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="time-pill mono" aria-label="Local time in Tamil Nadu, India">
      <Clock size={13} aria-hidden="true" />
      <span className="time-city">Tamil Nadu, IN</span>
      <span className="time-mobile">Local time</span>
      <strong>{time ?? "--:--"}</strong>
    </span>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(getTheme());
    const onTheme = (event: Event) => setThemeState((event as CustomEvent<Theme>).detail);
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu whenever the route changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    return () => lockScroll(false);
  }, []);

  const handleNav = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setOpen(false);
      if (isHome && href.startsWith("/#")) {
        event.preventDefault();
        const id = href.slice(2);
        window.history.replaceState(null, "", `#${id}`);
        // Wait a frame so the menu unlock does not fight the smooth scroll.
        window.setTimeout(() => scrollToSection(id), 30);
      }
    },
    [isHome],
  );

  const handleBrand = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      setOpen(false);
      if (isHome) {
        event.preventDefault();
        window.history.replaceState(null, "", window.location.pathname);
        scrollToY(0);
      }
    },
    [isHome],
  );

  const nextThemeLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <>
      <header className={`site-header${scrolled || !isHome ? " is-scrolled" : ""}`}>
        <nav className="nav-inner" aria-label="Primary">
          <Link href="/" className="brand" onClick={handleBrand} aria-label="Vikram S — home">
            Vikram S<span>.</span>
          </Link>

          <ul className="nav-links">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="nav-link" onClick={(e) => handleNav(e, link.href)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="nav-right">
            <LocalClock />
            <button
              type="button"
              className="icon-btn theme-mobile"
              onClick={() => toggleTheme()}
              aria-label={nextThemeLabel}
              title={nextThemeLabel}
            >
              {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="icon-btn menu-btn"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        className={`mmenu${open ? " is-open" : ""}`}
        aria-hidden={!open}
        data-lenis-prevent
      >
        <div className="mmenu-top">
          <Link href="/" className="brand" onClick={handleBrand} tabIndex={open ? 0 : -1}>
            Vikram S<span>.</span>
          </Link>
          <button
            type="button"
            className="icon-btn"
            style={{ display: "inline-flex" }}
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <ul className="mmenu-list">
          {navLinks.map((link, index) => (
            <li key={link.href}>
              <Link href={link.href} onClick={(e) => handleNav(e, link.href)} tabIndex={open ? 0 : -1}>
                <span className="num mono">0{index + 1}</span>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mmenu-foot">
          <a href={`mailto:${profile.email}`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            {profile.email}
          </a>
          <div style={{ display: "flex", gap: 18, marginTop: 4 }}>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              style={{ display: "inline-flex", alignItems: "center", gap: 7 }}
            >
              <GitHubIcon size={15} /> GitHub
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              style={{ display: "inline-flex", alignItems: "center", gap: 7 }}
            >
              <LinkedInIcon size={15} /> LinkedIn
            </a>
          </div>
          <p className="mono" style={{ marginTop: 10, fontSize: 11.5, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            <span style={{ color: "var(--accent)" }}>●</span> {profile.status}
          </p>
        </div>
      </div>
    </>
  );
}
