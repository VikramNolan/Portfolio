"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import AmbientVanta from "./AmbientVanta";
import BlurText from "./reactbits/BlurText";
import Magnet from "./reactbits/Magnet";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { navLinks, profile, projects } from "@/lib/content";
import { scrollToSection, scrollToY } from "@/lib/scroll";

const CONTACT_SKY = {
  baseColor: 0x140e09,
  lowlightColor: 0x3f2510,
  midtoneColor: 0x8a5222,
  highlightColor: 0xf0a35e,
  blurFactor: 0.78,
  speed: 0.8,
  zoom: 0.8,
  scale: 1.6,
  scaleMobile: 3,
};

export default function ContactFooter() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyEmail = useCallback(async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = profile.email;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2400);
    }
  }, []);

  const handleNav = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (isHome && href.startsWith("/#")) {
        event.preventDefault();
        const id = href.slice(2);
        window.history.replaceState(null, "", `#${id}`);
        scrollToSection(id);
      }
    },
    [isHome],
  );

  return (
    <footer id="contact" className="contact" aria-label="Contact">
      <div className="panel on-dark">
        <AmbientVanta effect="FOG" className="panel-vanta" options={CONTACT_SKY} />

        <div className="panel-inner">
          <p className="status-line">
            <span className="pulse-dot" aria-hidden="true" />
            {profile.status}
          </p>

          <div className="contact-heading" role="heading" aria-level={2}>
            <BlurText
              text="Hiring for a Data Science or ML role?"
              animateBy="words"
              delay={45}
              trigger="view"
              className="font-semibold"
            />
            <BlurText text="Let's talk." animateBy="letters" delay={38} trigger="view" color="#f0a35e" />
          </div>

          <p className="contact-copy">
            I&apos;m looking for a full-time Data Science or ML role where I can ship real models and
            GenAI systems with a team that cares about craft. Have a role, a project or just a question?
            My inbox is open — I usually reply within a day or two.
          </p>

          <div className="contact-ctas">
            <Magnet padding={50} magnetStrength={5}>
              <a className="pill pill-solid" href={`mailto:${profile.email}`}>
                <Mail size={16} aria-hidden="true" />
                Email me
                <span className="pill-arrow" aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </a>
            </Magnet>
            <Magnet padding={50} magnetStrength={5}>
              <button type="button" className="pill pill-ghost" onClick={copyEmail}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? "Copied!" : "Copy email"}
              </button>
            </Magnet>
            <span className="copy-note mono" role="status" aria-live="polite">
              {copied ? "Copied to clipboard" : ""}
            </span>
          </div>

          <div className="contact-ctas" style={{ marginTop: 14 }}>
            <a
              className="pill pill-ghost pill-sm"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon size={15} />
              GitHub
            </a>
            <a
              className="pill pill-ghost pill-sm"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon size={15} />
              LinkedIn
            </a>
            <span className="copy-note mono" style={{ minWidth: 0 }}>
              {profile.email}
            </span>
          </div>

          <div className="footer-grid">
            <div className="footer-col work-col">
              <h3>Work</h3>
              <ul>
                {projects.map((project) => (
                  <li key={project.slug}>
                    <Link href={`/projects/${project.slug}`} className="with-dot">
                      <span
                        aria-hidden="true"
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: `var(--${project.door})`,
                          flex: "none",
                          boxShadow: "0 0 0 1px rgba(243,234,217,0.16)",
                        }}
                      />
                      {project.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h3>Navigate</h3>
              <ul>
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} onClick={(e) => handleNav(e, link.href)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h3>Connect</h3>
              <ul>
                <li>
                  <a href={`mailto:${profile.email}`}>Email</a>
                </li>
                <li>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h3>Status</h3>
              <ul>
                <li className="with-dot" style={{ listStyle: "none" }}>
                  <span className="pulse-dot" aria-hidden="true" style={{ width: 7, height: 7 }} />
                  Open to full-time roles
                </li>
                <li>{profile.location}</li>
                <li>IST · UTC+5:30</li>
                <li>B.Sc. IT · Class of 2026</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Vikram S. Designed and developed from scratch.</span>
            <button
              type="button"
              className="back-link"
              style={{ background: "none", border: 0, cursor: "pointer", padding: 0 }}
              onClick={() => {
                if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
                scrollToY(0);
              }}
            >
              Back to top
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
