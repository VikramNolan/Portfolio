"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import AmbientVanta from "./AmbientVanta";
import { planets } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { registerSnapZone, scrollToY } from "@/lib/scroll";

// Vanta Fog, tuned to a warm, low ember palette that sits behind the orbit map.
const SKY_OPTIONS = {
  baseColor: 0x160f0a,
  lowlightColor: 0x4a2b12,
  midtoneColor: 0x8a5222,
  highlightColor: 0xf0a35e,
  blurFactor: 0.72,
  speed: 0.85,
  zoom: 0.85,
  scale: 1.7,
  scaleMobile: 3,
};

const ORBIT_RX = [118, 174, 230, 286, 342, 398, 454];
const ORBIT_SPEED = [0.24, 0.2, 0.17, 0.148, 0.128, 0.112, 0.096];
const ORBIT_START = [2.35, 0.25, 2.85, 5.35, 3.55, 0.85, 1.8];
const ORBIT_TILT = 0.5;
const PLANET_RADIUS = [11, 14, 9.5, 12, 16, 14, 18];
const MONO = 'ui-monospace, "SFMono-Regular", Menlo, monospace';

type Star = { x: number; y: number; r: number; base: number; phase: number; speed: number };

function makeStars(count: number): Star[] {
  let seed = 0x9e3779b9;
  const rand = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    r: 0.4 + rand() * 1.35,
    base: 0.22 + rand() * 0.55,
    phase: rand() * Math.PI * 2,
    speed: 0.4 + rand() * 1.5,
  }));
}

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgba(hex: string, alpha: number) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mix(hex: string, target: string, amount: number) {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  const c = a.map((value, index) => Math.round(value + (b[index] - value) * amount));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function StaticJourney() {
  return (
    <div className="journey-static">
      <div className="wrap">
        <p className="eyebrow-dot">
          <span className="pulse-dot" aria-hidden="true" />
          My journey · {String(planets.length).padStart(2, "0")} milestones
        </p>
        <h2 className="display">
          From a computer science classroom to{" "}
          <span style={{ color: "#8d8171" }}>generative AI.</span>
        </h2>
        <p className="lead">
          The classes, competitions, internship and projects that shaped how I think about data,
          models and the people who use them.
        </p>

        <ol className="j-list">
          {planets.map((planet, index) => (
            <li
              key={planet.title}
              className="j-item"
              style={{ "--p-color": planet.color } as React.CSSProperties}
            >
              <p className="j-period mono">
                <i aria-hidden="true" />
                {planet.period} · {String(index + 1).padStart(2, "0")}/{String(planets.length).padStart(2, "0")}
              </p>
              <h3>{planet.title}</h3>
              <p className="j-place">{planet.place}</p>
              <ul>
                {planet.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="j-outro">
          <strong>Now: building GenAI systems and open to full-time roles.</strong>
          <span>If you&apos;re hiring for Data Science or ML, I&apos;d love to talk.</span>
        </p>
      </div>
    </div>
  );
}

export default function Journey() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const goToRef = useRef<(index: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const activeIndexRef = useRef(0);

  const commitActive = useCallback((index: number) => {
    if (activeIndexRef.current === index) return;
    activeIndexRef.current = index;
    setActive(index);
  }, []);

  // Orbit engine. Desktop scrubs the planets with the pinned scroll; compact
  // screens keep the orbiting canvas and switch planets with the dot nav.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const setupScene = (pinned: boolean) => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!stage || !canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const count = planets.length;
      const compact = !pinned;
      const stars = makeStars(compact ? 110 : 170);
      const maxRx = ORBIT_RX[ORBIT_RX.length - 1];
      let width = 0;
      let height = 0;
      let baseScale = 1;
      let inView = false;
      let disposed = false;
      let raf = 0;
      let lastFrame = 0;
      let elapsed = 0;
      const cam = { zoom: 1, ready: false };
      const maxZoom = 1.1;
      // Screen-space planet positions (compact mode) so the sky can be tapped.
      const planetHits: { x: number; y: number; r: number }[] = [];

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));
        // Compact (mobile/tablet) layouts run at a lower pixel ratio to keep the
        // orbit animation light on phones with high-density screens.
        const dprCap = compact ? 1.5 : 2;
        const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Fit the whole orbit map (including zoom, planet glow and label) inside
        // the sky box so it never runs under the card or controls.
        const fitX = (width - 100) / (2 * maxRx * maxZoom);
        const fitY = (height - 80) / (2 * maxRx * ORBIT_TILT * maxZoom);
        baseScale = Math.min(1.05, Math.max(0.3, Math.min(fitX, fitY)));
      };
      resize();

      const ro =
        typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null;
      if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

      const planetPosition = (index: number, time: number) => {
        const rx = ORBIT_RX[index % ORBIT_RX.length] * baseScale;
        const ry = rx * ORBIT_TILT;
        const angle = ORBIT_START[index % ORBIT_START.length] + time * ORBIT_SPEED[index % ORBIT_SPEED.length];
        return { x: Math.cos(angle) * rx, y: Math.sin(angle) * ry, angle, rx, ry };
      };

      const draw = (time: number, dt: number) => {
        const index = Math.min(count - 1, Math.max(0, activeIndexRef.current));
        const planet = planets[index];
        const color = planet.color;

        if (!pinned && barRef.current) {
          barRef.current.style.transform = `scaleX(${((index + 1) / count).toFixed(4)})`;
        }

        const anchorX = width * 0.5;
        const anchorY = height * 0.5;

        // --- camera ---
        // The sky box is already a reserved lane, so the orbit stays centred
        // there and only eases its zoom between milestones.
        const targetZoom = index === 0 ? 1.04 : maxZoom;
        if (!cam.ready) {
          cam.zoom = targetZoom;
          cam.ready = true;
        } else {
          const ease = 1 - Math.exp(-dt * 2.8);
          cam.zoom += (targetZoom - cam.zoom) * ease;
        }

        const toScreenX = (wx: number) => anchorX + wx * cam.zoom;
        const toScreenY = (wy: number) => anchorY + wy * cam.zoom;

        ctx.clearRect(0, 0, width, height);

        // --- stars ---
        for (const star of stars) {
          const alpha = star.base * (0.6 + 0.4 * Math.sin(time * star.speed + star.phase));
          ctx.fillStyle = `rgba(243, 234, 217, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // --- orbits ---
        const sunX = toScreenX(0);
        const sunY = toScreenY(0);
        for (let i = 0; i < count; i++) {
          const pos = planetPosition(i, time);
          const rx = pos.rx * cam.zoom;
          const ry = pos.ry * cam.zoom;
          ctx.beginPath();
          ctx.ellipse(sunX, sunY, rx, ry, 0, 0, Math.PI * 2);
          if (i === index) {
            ctx.strokeStyle = rgba(planets[i].color, 0.42);
            ctx.lineWidth = 1.3;
          } else {
            ctx.strokeStyle = "rgba(243, 234, 217, 0.085)";
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }

        // --- sun ---
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const glowRadius = 120 * cam.zoom * baseScale;
        const glow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, glowRadius);
        glow.addColorStop(0, "rgba(255, 214, 150, 0.9)");
        glow.addColorStop(0.22, "rgba(240, 163, 94, 0.5)");
        glow.addColorStop(0.55, "rgba(200, 110, 50, 0.16)");
        glow.addColorStop(1, "rgba(200, 110, 50, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const coreRadius = 15 * cam.zoom * Math.max(0.8, baseScale);
        const core = ctx.createRadialGradient(sunX - coreRadius * 0.3, sunY - coreRadius * 0.3, 1, sunX, sunY, coreRadius);
        core.addColorStop(0, "#fff6e2");
        core.addColorStop(0.55, "#f6b56d");
        core.addColorStop(1, "#c56b2a");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(sunX, sunY, coreRadius, 0, Math.PI * 2);
        ctx.fill();

        // --- planets ---
        for (let i = 0; i < count; i++) {
          const p = planetPosition(i, time);
          const sx = toScreenX(p.x);
          const sy = toScreenY(p.y);
          const isActive = i === index;
          const baseR = PLANET_RADIUS[i % PLANET_RADIUS.length];
          const radius = baseR * (isActive ? 1.55 : 1) * cam.zoom * Math.max(0.72, baseScale);
          const pColor = planets[i].color;
          planetHits[i] = { x: sx, y: sy, r: radius };

          if (isActive) {
            // trail behind the active planet along its orbit
            ctx.beginPath();
            ctx.ellipse(
              sunX,
              sunY,
              p.rx * cam.zoom,
              p.ry * cam.zoom,
              0,
              p.angle - 0.62,
              p.angle,
            );
            const trail = ctx.createLinearGradient(sx, sy, sunX, sunY);
            trail.addColorStop(0, rgba(pColor, 0.85));
            trail.addColorStop(1, rgba(pColor, 0));
            ctx.strokeStyle = trail;
            ctx.lineWidth = 2.4;
            ctx.lineCap = "round";
            ctx.stroke();

            // pulsing halo
            const pulse = 1 + Math.sin(time * 2.2) * 0.08;
            ctx.beginPath();
            ctx.arc(sx, sy, radius + 11 * pulse, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(pColor, 0.55);
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // glow
          const halo = ctx.createRadialGradient(sx, sy, radius * 0.4, sx, sy, radius * (isActive ? 3.1 : 2.1));
          halo.addColorStop(0, rgba(pColor, isActive ? 0.4 : 0.22));
          halo.addColorStop(1, rgba(pColor, 0));
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, radius * (isActive ? 3.1 : 2.1), 0, Math.PI * 2);
          ctx.fill();

          // body
          const body = ctx.createRadialGradient(sx - radius * 0.35, sy - radius * 0.35, radius * 0.08, sx, sy, radius);
          body.addColorStop(0, mix(pColor, "#fff8ea", 0.6));
          body.addColorStop(0.5, pColor);
          body.addColorStop(1, mix(pColor, "#000000", 0.58));
          ctx.fillStyle = body;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();

          // ring on a couple of planets for variety
          if (i === 4 || i === 5) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(-0.42);
            ctx.beginPath();
            ctx.ellipse(0, 0, radius * 1.85, radius * 0.55, 0, 0, Math.PI * 2);
            ctx.strokeStyle = rgba(pColor, isActive ? 0.75 : 0.4);
            ctx.lineWidth = Math.max(1.2, radius * 0.13);
            ctx.stroke();
            ctx.restore();
          }

          // dim inactive planets a touch so the active one reads first
          if (!isActive) {
            ctx.fillStyle = "rgba(11, 9, 8, 0.25)";
            ctx.beginPath();
            ctx.arc(sx, sy, radius, 0, Math.PI * 2);
            ctx.fill();
          }

          if (isActive) {
            // label pill below the planet
            const label = `${String(i + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}  ·  ${planets[i].short.toUpperCase()}`;
            ctx.font = `600 11px ${MONO}`;
            const textWidth = ctx.measureText(label).width;
            const pillW = textWidth + 26;
            const pillH = 24;
            const px = Math.min(width - pillW / 2 - 14, Math.max(pillW / 2 + 14, sx));
            const labelBottom = height - Math.min(90, height * 0.26);
            const labelTop = Math.min(42, height * 0.16);
            const below = sy + radius + 34;
            const above = sy - radius - 34;
            const py =
              below <= labelBottom
                ? below
                : above >= labelTop
                  ? above
                  : Math.max(labelTop, Math.min(labelBottom, below));
            ctx.beginPath();
            ctx.roundRect(px - pillW / 2, py - pillH / 2, pillW, pillH, pillH / 2);
            ctx.fillStyle = "rgba(11, 9, 8, 0.78)";
            ctx.fill();
            ctx.strokeStyle = rgba(color, 0.55);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = "#f3ead9";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, px, py + 0.5);
          }
        }
      };

      // Only advance the orbit while the stage is actually on screen and the
      // tab is visible; off-screen the requestAnimationFrame loop is stopped.
      const frame = (now: number) => {
        raf = 0;
        if (disposed || !inView || document.hidden) {
          lastFrame = 0;
          return;
        }
        const delta = lastFrame ? (now - lastFrame) / 1000 : 1 / 60;
        lastFrame = now;
        const dt = Math.min(0.05, Math.max(0.001, delta));
        elapsed += dt;
        draw(elapsed, dt);
        raf = window.requestAnimationFrame(frame);
      };

      const startLoop = () => {
        if (disposed || raf || !inView || document.hidden) return;
        lastFrame = 0;
        raf = window.requestAnimationFrame(frame);
      };

      const stopLoop = () => {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
        }
        lastFrame = 0;
      };

      const onVisibility = () => {
        if (document.hidden) stopLoop();
        else startLoop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      const onContextLost = (event: Event) => {
        event.preventDefault();
        stopLoop();
      };
      const onContextRestored = () => {
        resize();
        startLoop();
      };
      canvas.addEventListener("contextlost", onContextLost);
      canvas.addEventListener("contextrestored", onContextRestored);

      // Compact layout: the sky is interactive — tap a planet to select it, or
      // swipe left/right to move to the next/previous milestone. `touch-action:
      // pan-y` in CSS keeps vertical page scrolling native while horizontal
      // swipes reach these handlers.
      let swipe: { id: number; x: number; y: number } | null = null;
      const onPointerDown = (event: PointerEvent) => {
        if (pinned || swipe) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pinned || !swipe || event.pointerId !== swipe.id) return;
        const dx = event.clientX - swipe.x;
        const dy = event.clientY - swipe.y;
        swipe = null;
        const current = activeIndexRef.current;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          const dir = dx < 0 ? 1 : -1;
          commitActive(Math.min(count - 1, Math.max(0, current + dir)));
          return;
        }
        if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
        const rect = canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        let best = -1;
        let bestDist = Infinity;
        for (let i = 0; i < planetHits.length; i++) {
          const hit = planetHits[i];
          if (!hit) continue;
          const dist = Math.hypot(px - hit.x, py - hit.y);
          if (dist <= Math.max(26, hit.r + 16) && dist < bestDist) {
            bestDist = dist;
            best = i;
          }
        }
        if (best >= 0 && best !== current) commitActive(best);
      };
      const onPointerCancel = (event: PointerEvent) => {
        if (swipe && event.pointerId === swipe.id) swipe = null;
      };
      if (!pinned) {
        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointerup", onPointerUp);
        canvas.addEventListener("pointercancel", onPointerCancel);
      }

      let io: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
            if (inView) startLoop();
            else stopLoop();
          },
          { threshold: 0.01 },
        );
        io.observe(stage);
      } else {
        inView = true;
        startLoop();
      }

      const onResize = () => resize();
      window.addEventListener("resize", onResize, { passive: true });

      let unregisterSnap: (() => void) | null = null;

      if (pinned) {
        const total = count;
        const snapPoints = planets.map((_, i) => (i + 0.5) / total);
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 0.72 * count + 260)}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const progress = Math.min(0.999999, Math.max(0, self.progress));
              const index = Math.min(count - 1, Math.floor(progress * count));
              commitActive(index);
              if (barRef.current) {
                barRef.current.style.transform = `scaleX(${Math.max(0.02, self.progress).toFixed(4)})`;
              }
            },
          },
        });
        timeline.to({}, { duration: 1, ease: "none" });

        goToRef.current = (index: number) => {
          const trigger = timeline.scrollTrigger;
          if (!trigger) return;
          const target = trigger.start + ((index + 0.5) / total) * (trigger.end - trigger.start);
          scrollToY(target);
        };

        unregisterSnap = registerSnapZone({
          id: "journey",
          getRange: () =>
            timeline.scrollTrigger
              ? { start: timeline.scrollTrigger.start, end: timeline.scrollTrigger.end }
              : null,
          points: snapPoints,
          duration: 0.6,
        });

        const progress = timeline.scrollTrigger?.progress ?? 0;
        const initialIndex = Math.min(
          count - 1,
          Math.floor(Math.min(0.999999, Math.max(0, progress)) * count),
        );
        activeIndexRef.current = initialIndex;
        setActive(initialIndex);
      } else {
        // Compact layout: no pin, no scroll scrub. The dot nav switches the
        // active planet and the orbit keeps its continuous motion.
        goToRef.current = (index: number) => {
          commitActive(Math.min(count - 1, Math.max(0, index)));
        };
      }

      return () => {
        disposed = true;
        unregisterSnap?.();
        stopLoop();
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("contextlost", onContextLost);
        canvas.removeEventListener("contextrestored", onContextRestored);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerCancel);
        ro?.disconnect();
        io?.disconnect();
        goToRef.current = () => {};
      };
    };

    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () =>
      setupScene(true),
    );
    mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference)", () =>
      setupScene(false),
    );

    return () => mm.revert();
  }, [commitActive]);

  const goTo = useCallback((index: number) => {
    goToRef.current(index);
  }, []);

  const current = planets[active];
  const count = planets.length;

  return (
    <section id="journey" className="journey" ref={rootRef} aria-label="My journey">
      <StaticJourney />

      <div className="journey-enhanced">
        <div className="journey-stage" ref={stageRef}>
          <AmbientVanta effect="FOG" className="journey-vanta" options={SKY_OPTIONS} />

          <div className="j-heading">
            <p className="eyebrow-dot">
              <span className="pulse-dot" aria-hidden="true" />
              My journey · {String(count).padStart(2, "0")} milestones
            </p>
            <h2 className="display">
              Seven planets,{" "}
              <span style={{ color: "#8d8171" }}>one orbit.</span>
            </h2>
            <p className="j-heading-copy">
              <span className="j-copy-desktop">
                Scroll to travel through the classes, competitions, internship and projects that
                shaped how I build.
              </span>
              <span className="j-copy-compact">
                Swipe the sky or tap a planet to travel through the classes, competitions, internship
                and projects that shaped how I build.
              </span>
            </p>
          </div>

          <div className="journey-sky" aria-hidden="true">
            <canvas ref={canvasRef} className="journey-canvas" />
          </div>

          <div
            key={active}
            className="j-card"
            data-lenis-prevent
            style={{ "--p-color": current.color } as React.CSSProperties}
            aria-live="polite"
          >
            <div className="j-card-top mono">
              <span>{current.period}</span>
              <span className="j-planet-chip mono">
                <i aria-hidden="true" />
                {current.short}
              </span>
            </div>
            <h3 className="display">{current.title}</h3>
            <p className="j-place">{current.place}</p>
            <ul>
              {current.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="j-controls">
            <div className="j-hud">
              <div className="j-odo mono" aria-live="polite">
                {String(active + 1).padStart(2, "0")}{" "}
                <span>/ {String(count).padStart(2, "0")}</span>
              </div>
              <div className="j-progress" aria-hidden="true">
                <span ref={barRef} />
              </div>
              <button type="button" className="j-back" onClick={() => goTo(0)}>
                <RotateCcw size={13} aria-hidden="true" />
                Back to start
              </button>
            </div>

            <div
              className="j-nav"
              role="group"
              aria-label="Jump to a milestone"
              onKeyDown={(event) => {
                const key = event.key;
                if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") {
                  return;
                }
                event.preventDefault();
                const next =
                  key === "ArrowLeft"
                    ? Math.max(0, active - 1)
                    : key === "ArrowRight"
                      ? Math.min(count - 1, active + 1)
                      : key === "Home"
                        ? 0
                        : count - 1;
                goTo(next);
                event.currentTarget.querySelectorAll<HTMLButtonElement>(".j-dot")[next]?.focus();
              }}
            >
              {planets.map((planet, index) => (
                <button
                  key={planet.title}
                  type="button"
                  className="j-dot"
                  style={{ "--c": planet.color } as React.CSSProperties}
                  aria-current={index === active ? "true" : undefined}
                  aria-label={`${index + 1} of ${count}: ${planet.title} (${planet.period})`}
                  onClick={() => goTo(index)}
                >
                  <i aria-hidden="true" />
                  <span className="j-tip">{planet.short}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
