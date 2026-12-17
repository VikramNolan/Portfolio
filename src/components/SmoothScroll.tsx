"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { INTRO_EVENT } from "@/lib/intro";
import {
  getSnapZones,
  registerLenis,
  scrollToSection,
  scrollToYImmediate,
} from "@/lib/scroll";

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Lenis owns smooth scrolling; GSAP's ticker drives its RAF loop and
 * ScrollTrigger listens to Lenis scroll events so pins stay in sync.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.105,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      anchors: false,
    });

    registerLenis(lenis);
    if (document.documentElement.dataset.intro !== "seen" && pathname === "/") {
      lenis.stop();
    }

    // Settle pinned sections on their nearest snap point once scrolling stops.
    let snapTimer = 0;
    let snappingTo: number | null = null;
    const runSnap = () => {
      const y = window.scrollY;
      if (snappingTo !== null) {
        // A snap we started is still in flight — let it finish rather than restarting it.
        if (Math.abs(lenis.targetScroll - snappingTo) < 2 && Math.abs(y - snappingTo) > 1.5) return;
        snappingTo = null;
      }
      for (const zone of getSnapZones()) {
        const range = zone.getRange();
        if (!range) continue;
        const span = range.end - range.start;
        if (span <= 0 || y < range.start - 1 || y > range.end + 1) continue;
        const progress = Math.min(1, Math.max(0, (y - range.start) / span));
        let bestPoint = zone.points[0] ?? 0;
        let bestDistance = Infinity;
        for (const point of zone.points) {
          const distance = Math.abs(point - progress);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestPoint = point;
          }
        }
        const target = range.start + bestPoint * span;
        if (Math.abs(target - y) > 2.5) {
          snappingTo = target;
          lenis.scrollTo(target, {
            duration: zone.duration ?? 0.5,
            easing: easeInOutCubic,
            onComplete: () => {
              if (snappingTo === target) snappingTo = null;
            },
          });
        }
        break;
      }
    };

    const onScroll = () => {
      ScrollTrigger.update();
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(runSnap, 130);
    };
    lenis.on("scroll", onScroll);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.clearTimeout(snapTimer);
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(raf);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      registerLenis(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On navigation: jump to top, or to the hash target once it exists.
  useEffect(() => {
    const run = () => {
      const hash = window.location.hash.replace("#", "");
      if (!hash || hash === "top") {
        scrollToYImmediate(0);
        ScrollTrigger.refresh();
        return;
      }
      window.setTimeout(() => {
        scrollToSection(hash);
        ScrollTrigger.refresh();
      }, 180);
    };

    let timer = 0;
    if (pathname === "/" && document.documentElement.dataset.intro !== "seen") {
      const handler = () => {
        timer = window.setTimeout(run, 250);
      };
      window.addEventListener(INTRO_EVENT, handler, { once: true });
      return () => {
        window.removeEventListener(INTRO_EVENT, handler);
        window.clearTimeout(timer);
      };
    }

    timer = window.setTimeout(run, 160);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
