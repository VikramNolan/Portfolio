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
  Sparkles,
  Wrench,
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
  gear: Wrench,
  database: Database,
  cloud: Cloud,
  grid: LayoutGrid,
  globe: Globe,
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
            <p className="skills-kicker mono">
              <span className="skills-pill">Skills</span>
            </p>
            <h2 className="display skills-title">
              What I <span className="skills-title-accent">work with.</span>
            </h2>
            <p className="skills-sub">
              A well-rounded skill set to build, learn and innovate in the world of AI &amp; Data
              Science.
            </p>
          </div>

          <div className="skills-grid">
            {skillGroups.map((group) => {
              const Icon = SKILL_ICONS[group.icon];
              return (
                <article className="skill-card" key={group.title}>
                  <header className="skill-card-head">
                    <span className="skill-card-icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={1.7} />
                    </span>
                    <div className="skill-card-copy">
                      <h3>{group.title}</h3>
                      <p className="skill-card-desc">{group.description}</p>
                    </div>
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
