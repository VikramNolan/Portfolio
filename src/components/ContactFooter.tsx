"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { navLinks, profile, projects } from "@/lib/content";
import { scrollToSection, scrollToY } from "@/lib/scroll";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xeakzyyg";

type FormState = "idle" | "sending" | "success" | "error";

export default function ContactFooter() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState<FormState>("idle");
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

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (formState === "sending") return;
      const form = event.currentTarget;
      setFormState("sending");

      try {
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error(`Formspree request failed: ${response.status}`);
        form.reset();
        setFormState("success");
      } catch {
        setFormState("error");
      }
    },
    [formState],
  );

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
      <div className="panel">
        <div className="panel-inner">
          <div className="contact-hero">
            <h2 className="contact-heading contact-serif">
              Let&apos;s build <em>something useful.</em>
            </h2>
            <p className="contact-status mono">
              <span className="contact-status-dot" aria-hidden="true" />
              Open to full-time roles
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-info">
              <p className="contact-copy">
                Have a role, a project or a dataset that needs a model?
                <br />
                Send a note and I&apos;ll get back to you.
              </p>

              <a className="contact-email contact-serif" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>

              <button type="button" className="contact-copy-btn mono" onClick={copyEmail}>
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied ? "Copied!" : "Copy email"}
              </button>
              <span className="sr-only" role="status" aria-live="polite">
                {copied ? "Email copied to clipboard" : ""}
              </span>

              <ul className="contact-rows">
                <li>
                  <span className="contact-row-label mono">Phone</span>
                  <a href={profile.phoneHref}>{profile.phone}</a>
                </li>
                <li>
                  <span className="contact-row-label mono">LinkedIn</span>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    {profile.linkedinPath}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <span className="contact-row-label mono">GitHub</span>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">
                    {profile.githubPath}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            <form
              className="contact-form-card"
              action={FORMSPREE_ENDPOINT}
              method="POST"
              onSubmit={handleSubmit}
            >
              <input type="hidden" name="_subject" value="New message from vikram-portfolio" />
              <input
                type="text"
                name="_gotcha"
                className="contact-honeypot"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="contact-field">
                <label htmlFor="contact-name" className="mono">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email" className="mono">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message" className="mono">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="What would you like to build?"
                  required
                />
              </div>

              {formState === "success" && (
                <p className="contact-form-note is-success" role="status">
                  Thanks — your message is on its way. I&apos;ll get back to you soon.
                </p>
              )}
              {formState === "error" && (
                <p className="contact-form-note is-error" role="alert">
                  Something went wrong. Please email me directly at {profile.email}.
                </p>
              )}

              <div className="contact-form-actions">
                <button type="submit" className="contact-submit" disabled={formState === "sending"}>
                  {formState === "sending"
                    ? "Sending..."
                    : formState === "success"
                      ? "Message sent"
                      : "Send message"}
                  {formState === "success" ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <ArrowUpRight size={16} aria-hidden="true" />
                  )}
                </button>
                <p className="contact-privacy">
                  Your details are only used to reply to this message.
                </p>
              </div>
            </form>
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
                  <a href={profile.phoneHref}>Phone</a>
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
                  <span className="contact-status-dot" aria-hidden="true" />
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
