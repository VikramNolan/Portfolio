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
 * Mounts only while scrolled near the section, never on small screens, and
 * stays off for users who prefer reduced motion. Failures (including WebGL
 * context loss) are swallowed so the CSS gradient underneath always remains
 * a complete fallback.
 */
export default function AmbientVanta({ effect, className, options }: AmbientVantaProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (typeof IntersectionObserver === "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "240px 0px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(max-width: 899px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let alive = true;
    let instance: VantaEffect | null = null;
    let canvas: HTMLCanvasElement | null = null;

    function destroyInstance() {
      if (canvas) {
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        canvas = null;
      }
      if (instance) {
        try {
          instance.destroy();
        } catch {
          /* noop */
        }
        instance = null;
      }
    }

    function handleContextLost(event: Event) {
      // Stop the dead WebGL loop and leave the CSS gradient as the fallback.
      event.preventDefault();
      destroyInstance();
    }

    const boot = async () => {
      try {
        const THREE = await import("three");
        if (!alive || !host.isConnected) return;
        const mod =
          effect === "FOG"
            ? await import("vanta/dist/vanta.fog.min")
            : await import("vanta/dist/vanta.net.min");
        const factory = (mod.default ?? mod) as (opts: Record<string, unknown>) => VantaEffect;
        if (!alive || !host.isConnected || typeof factory !== "function") return;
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
        canvas = host.querySelector("canvas");
        canvas?.addEventListener("webglcontextlost", handleContextLost);
      } catch (error) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(`[AmbientVanta] ${effect} could not start; CSS fallback is showing.`, error);
        }
      }
    };

    void boot();

    return () => {
      alive = false;
      destroyInstance();
    };
  }, [near, effect, options]);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
