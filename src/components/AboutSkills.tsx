"use client";

import { useEffect, useRef } from "react";
import {
  ChartColumn,
  Cloud,
  Code2,
  Database,
  Globe,
  GraduationCap,
  LayoutGrid,
  Mail,
  MapPin,
  Settings,
  Sparkles,
} from "lucide-react";
import { achievements, profile, skillGroups, type SkillIcon } from "@/lib/content";
import { gsap } from "@/lib/gsap";

const SKILL_ICONS: Record<
  SkillIcon,
  React.ComponentType<{ size?: number | string; strokeWidth?: number; "aria-hidden"?: boolean }>
> = {
  code: Code2,
  sparkles: Sparkles,
  chart: ChartColumn,
  gear: Settings,
  database: Database,
  cloud: Cloud,
  grid: LayoutGrid,
  globe: Globe,
};

/** The two densest categories take a wider desktop card so the 3-column grid fills cleanly. */
const WIDE_CARDS = new Set<SkillIcon>(["sparkles", "gear"]);

const skillLayout = (icon: SkillIcon) => {
  if (icon === "globe") return " is-full";
  if (WIDE_CARDS.has(icon)) return " is-wide";
  if (icon === "grid") return " is-tablet-wide";
  return "";
};

export default function AboutSkills() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".reveal-item", root);
      items.forEach((item) => {
        gsap.from(item, {
          y: 34,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: {
            trigger: item,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="about" ref={rootRef} aria-label="About and skills">
      <div className="wrap">
        <div className="about-block about-grid reveal-item">
          <div className="about-side">
            <p className="eyebrow-dot">
              <span className="pulse-dot" aria-hidden="true" />
              About
            </p>
            <h2 className="display" style={{ marginTop: 16 }}>
              A data scientist who likes the whole build.
            </h2>
            <div className="about-meta">
              <span>
                <MapPin size={15} aria-hidden="true" />
                {profile.location}
              </span>
              <span>
                <GraduationCap size={15} aria-hidden="true" />
                B.Sc. Information Technology · 2026
              </span>
              <span>
                <Mail size={15} aria-hidden="true" />
                <a href={`mailto:${profile.email}`} className="link-u">
                  {profile.email}
                </a>
              </span>
            </div>
          </div>

          <div className="about-prose">
            {profile.about.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}

            <div className="achievements">
              {achievements.map((item) => (
                <p className="achievement" key={item.text}>
                  <span className="yr mono">{item.year}</span>
                  <span>{item.text}</span>
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="about-block reveal-item">
          <div className="skills-head">
            <div>
              <p className="eyebrow-dot">
                <span className="pulse-dot" aria-hidden="true" />
                Skills &amp; tools
              </p>
              <h2 className="display" style={{ marginTop: 16 }}>
                What I work with.
              </h2>
            </div>
            <p className="skills-summary mono">
              {String(skillGroups.length).padStart(2, "0")} categories ·{" "}
              {skillGroups.reduce((sum, group) => sum + group.items.length, 0)} skills
            </p>
          </div>

          <div className="skills-grid">
            {skillGroups.map((group) => {
              const Icon = SKILL_ICONS[group.icon];
              return (
                <article
                  className={`skill-card${skillLayout(group.icon)}`}
                  key={group.title}
                >
                  <header className="skill-card-head">
                    <span className="skill-card-icon" aria-hidden="true">
                      <Icon size={17} strokeWidth={1.75} />
                    </span>
                    <h3>{group.title}</h3>
                    <span className="skill-card-count mono">
                      <span aria-hidden="true">{String(group.items.length).padStart(2, "0")}</span>
                      <span className="sr-only">{group.items.length} skills</span>
                    </span>
                  </header>
                  <div className="chips">
                    {group.items.map((item) => (
                      <span className="chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
