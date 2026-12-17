"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { INTRO_KEY, markIntroReveal, markIntroSeen } from "@/lib/intro";
import { lockScroll } from "@/lib/scroll";

/**
 * Curtain preloader: four stacked arches, a loading counter and a split
 * curtain that lifts to reveal the hero. Plays once per browser session.
 */
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen || document.documentElement.dataset.intro === "seen") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(false);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      markIntroSeen();
      setActive(false);
      return;
    }

    lockScroll(true);

    const q = gsap.utils.selector(root);
    const counter = { value: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        markIntroSeen();
        lockScroll(false);
        setActive(false);
      },
    });

    tl.from(q(".pre-arch"), { y: 30, autoAlpha: 0, stagger: 0.09, duration: 0.55 }, 0.05)
      .from(q(".pre-meta, .pre-bar"), { autoAlpha: 0, y: 10, duration: 0.4 }, 0.2)
      .to(
        counter,
        {
          value: 100,
          duration: 1.3,
          ease: "power2.inOut",
          onUpdate: () => {
            const v = Math.round(counter.value);
            if (numRef.current) numRef.current.textContent = String(v).padStart(3, "0");
            if (barRef.current) barRef.current.style.transform = `scaleX(${v / 100})`;
          },
        },
        0.25,
      )
      .to(q(".pre-inner"), { autoAlpha: 0, y: -16, duration: 0.32, ease: "power2.in" }, "+=0.1")
      // Let the hero animate in behind the curtains rather than after they've gone.
      .add(() => markIntroReveal(), ">-0.04")
      .to(q(".pre-curtain-l"), { xPercent: -101, duration: 0.95, ease: "power4.inOut" }, "<")
      .to(q(".pre-curtain-r"), { xPercent: 101, duration: 0.95, ease: "power4.inOut" }, "<");

    return () => {
      tl.kill();
    };
  }, []);

  if (!active) return null;

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div className="pre-curtain pre-curtain-l" />
      <div className="pre-curtain pre-curtain-r" />
      <div className="pre-inner">
        <div className="pre-stack">
          <span className="pre-arch" />
          <span className="pre-arch" />
          <span className="pre-arch" />
          <span className="pre-arch" />
        </div>
        <div className="pre-meta">
          <span>Vikram S · Portfolio</span>
          <span className="pre-num">
            <span ref={numRef}>000</span>
          </span>
        </div>
        <div className="pre-bar">
          <span ref={barRef} />
        </div>
      </div>
    </div>
  );
}
