"use client";

import { useEffect, useRef, useState } from "react";

type VantaEffect = { destroy: () => void; resize?: () => void };
type VantaName = "FOG" | "NET";

type AmbientVantaProps = {
  effect: VantaName;
  className?: string;
  /** Keep this object referentially stable (define it at module level). */
  options?: Record<string, unknown>;
};

/**
 * Lazy ambient WebGL background powered by Vanta + three.
 * Loads only when scrolled near, never on small screens, and stays off for
 * users who prefer reduced motion. Failures are swallowed so the CSS
 * gradient underneath always remains a complete fallback.
 */
export default function AmbientVanta({ effect, className, options }: AmbientVantaProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px 0px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(max-width: 899px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let alive = true;
    let instance: VantaEffect | null = null;

    const boot = async () => {
      try {
        const THREE = await import("three");
        if (!alive) return;
        const mod =
          effect === "FOG"
            ? await import("vanta/dist/vanta.fog.min")
            : await import("vanta/dist/vanta.net.min");
        const factory = (mod.default ?? mod) as (opts: Record<string, unknown>) => VantaEffect;
        if (!alive || typeof factory !== "function") return;
        instance = factory({
          el: host,
          THREE,
          mouseControls: false,
          touchControls: false,
          gyroControls: false,
          minHeight: 200,
          minWidth: 200,
          ...options,
        });
      } catch (error) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[AmbientVanta] ${effect} could not start; CSS fallback is showing.`, error);
        }
      }
    };

    void boot();

    return () => {
      alive = false;
      if (instance) {
        try {
          instance.destroy();
        } catch {
          /* noop */
        }
        instance = null;
      }
    };
  }, [ready, effect, options]);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
