"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, RotateCw, X } from "lucide-react";
import FlapBoard from "./FlapBoard";
import Magnet from "./reactbits/Magnet";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { profile } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { whenIntroDone } from "@/lib/intro";
import { scrollToSection } from "@/lib/scroll";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [touchColored, setTouchColored] = useState(false);

  // Touch devices have no hover, so reveal the colour portrait by default
  // instead of leaving it desaturated behind a hover-only effect.
  useEffect(() => {
    const query = window.matchMedia("(hover: none), (pointer: coarse)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouchColored(query.matches);
    const onChange = () => setTouchColored(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelIntro: (() => void) | undefined;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".hero-anim", root);
      const alreadySeen = document.documentElement.dataset.intro === "seen";

      if (alreadySeen) {
        gsap.from(items, {
          y: 26,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.075,
          delay: 0.06,
          clearProps: "opacity,visibility,transform",
        });
      } else {
        gsap.set(items, { y: 32, autoAlpha: 0 });
        cancelIntro = whenIntroDone(() => {
          gsap.to(items, {
            y: 0,
            autoAlpha: 1,
            duration: 1,
            ease: "power3.out",
            stagger: 0.08,
            delay: 0.08,
            clearProps: "opacity,visibility,transform",
          });
        });
      }
    }, root);

    return () => {
      cancelIntro?.();
      ctx.revert();
    };
  }, []);

  const handleTilt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || flipped) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`);
  };

  const handleTiltEnd = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  const jump = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    window.history.replaceState(null, "", `#${id}`);
    scrollToSection(id);
  };

  return (
    <section className="hero" ref={rootRef} id="top" aria-label="Introduction">
      <div className="hero-card">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow-dot hero-anim">
              <span className="pulse-dot" aria-hidden="true" />
              {profile.eyebrow}
            </p>

            <h1 className="display hero-anim">
              Hi, I&apos;m Vikram.
              <span className="line-dim">I build</span>
            </h1>

            <div className="hero-anim">
              <FlapBoard words={profile.flapWords} />
            </div>

            <p className="hero-line hero-anim">{profile.heroLine}</p>

            <div className="hero-ctas hero-anim">
              <Magnet padding={55} magnetStrength={6}>
                <a className="pill pill-solid" href="#contact" onClick={(e) => jump(e, "contact")}>
                  Get in touch
                  <span className="pill-arrow" aria-hidden="true">
                    <ArrowUpRight size={15} />
                  </span>
                </a>
              </Magnet>
              <Magnet padding={55} magnetStrength={6}>
                <a className="pill pill-ghost" href="#work" onClick={(e) => jump(e, "work")}>
                  View my work
                </a>
              </Magnet>
            </div>
          </div>

          <div className="hero-photo hero-anim">
            <div
              ref={cardRef}
              className={`photo-card${touchColored ? " is-colored" : ""}${flipped ? " is-flipped" : ""}`}
              onPointerMove={handleTilt}
              onPointerLeave={handleTiltEnd}
            >
              <div className="photo-face photo-front" inert={flipped}>
                <Image
                  src="/image.png"
                  alt="Portrait of Vikram S in a black hoodie against a light background"
                  fill
                  priority
                  sizes="(max-width: 900px) 88vw, 430px"
                />
                <span className="photo-grain" aria-hidden="true" />
                <span className="photo-hint" aria-hidden="true">
                  Hover to colour
                </span>
                <button
                  type="button"
                  className="photo-card-btn"
                  onClick={() => {
                    handleTiltEnd();
                    setFlipped(true);
                  }}
                  aria-label="Flip photo to show my card"
                >
                  <RotateCw size={14} aria-hidden="true" />
                  {profile.cardNote}
                </button>
              </div>

              <div className="photo-face photo-back" inert={!flipped}>
                <button
                  type="button"
                  className="card-close"
                  onClick={() => setFlipped(false)}
                  aria-label="Flip back to photo"
                >
                  <X size={14} aria-hidden="true" style={{ display: "inline", verticalAlign: "-2px", marginRight: 4 }} />
                  Photo
                </button>
                <p className="card-mark display">
                  Vikram S<span>.</span>
                </p>
                <h3 className="display">Vikram S</h3>
                <p className="card-role">Data Science &amp; Machine Learning Professional</p>
                <div className="card-rows mono">
                  <span>
                    <Mail size={14} aria-hidden="true" />
                    <a href={`mailto:${profile.email}`} className="link-u">
                      {profile.email}
                    </a>
                  </span>
                  <span>
                    <GitHubIcon size={14} />
                    <a href={profile.github} target="_blank" rel="noopener noreferrer" className="link-u">
                      {profile.githubLabel}
                    </a>
                  </span>
                  <span>
                    <LinkedInIcon size={14} />
                    <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="link-u">
                      {profile.linkedinLabel}
                    </a>
                  </span>
                  <span>
                    <MapPin size={14} aria-hidden="true" />
                    {profile.location}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-strip hero-anim">
          <span className="strip-item">
            <span className="pulse-dot" aria-hidden="true" />
            {profile.status}
          </span>
          <span className="strip-item">
            <MapPin size={14} aria-hidden="true" />
            {profile.location}
          </span>
          <span className="strip-item scroll-cue">
            Scroll to explore <span aria-hidden="true">↓</span>
          </span>
        </div>
      </div>
    </section>
  );
}
