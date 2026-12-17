"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleCheck } from "lucide-react";
import SpotlightCard from "./reactbits/SpotlightCard";
import { projects } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { registerSnapZone } from "@/lib/scroll";

const HOLD = 0.45;
const MOVE = 1.0;
const SLOT = HOLD + MOVE; // 1.45s from one door's rest to the next
const DOOR_OPEN_MS = 640;

function StaticDoors() {
  return (
    <div className="doors-static">
      <div className="doors-mobile-head">
        <p className="eyebrow-dot" style={{ justifyContent: "center" }}>
          <span className="pulse-dot" aria-hidden="true" />
          Selected work · 04 projects
        </p>
        <h2 className="display" style={{ marginTop: 14 }}>
          Choose a <span className="dim">door.</span>
        </h2>
      </div>

      <div className="doors-cards">
        {projects.map((project, index) => (
          <article
            key={project.slug}
            className="door-card"
            style={{ "--door-c": `var(--${project.door})` } as React.CSSProperties}
          >
            <div className="door-card-art" aria-hidden="true">
              <span className="mini-door" data-plate={project.plate} />
              <span className="mini-floor" />
            </div>
            <div className="door-card-body">
              <span className="idx mono">
                Door {String(index + 1).padStart(2, "0")} · {project.year}
              </span>
              <h3>{project.title}</h3>
              <p className="sub">{project.tagline}</p>
              <ul>
                {project.bullets.slice(0, 3).map((bullet) => (
                  <li key={bullet}>
                    <CircleCheck size={15} aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/projects/${project.slug}`} className="door-card-link">
                Step through
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function Doors() {
  const router = useRouter();
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hallRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<number | null>(null);
  const openingRef = useRef(false);
  const [active, setActive] = useState(0);
  const [opening, setOpening] = useState<number | null>(null);
  const [overActiveDoor, setOverActiveDoor] = useState(false);

  const openDoor = useCallback(
    (index: number) => {
      if (openingRef.current) return;
      const project = projects[index];
      if (!project) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(`/projects/${project.slug}`);
        return;
      }
      openingRef.current = true;
      setOpening(index);
      openTimer.current = window.setTimeout(() => {
        router.push(`/projects/${project.slug}`);
        window.setTimeout(() => {
          openingRef.current = false;
          setOpening(null);
        }, 900);
      }, DOOR_OPEN_MS);
    },
    [router],
  );

  // Warm the route for whichever door is in focus.
  useEffect(() => {
    const project = projects[active];
    if (project) router.prefetch(`/projects/${project.slug}`);
  }, [active, router]);

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current);
    };
  }, []);

  // Pinned hallway: only on wide screens without reduced motion (mirrors CSS).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const stage = stageRef.current;
      const hall = hallRef.current;
      const track = trackRef.current;
      if (!stage || !hall || !track) return;

      const units = Array.from(track.querySelectorAll<HTMLElement>(".unit"));
      const count = units.length;
      if (count < 2) return;

      const positionFor = (index: number) => {
        const hallWidth = hall.clientWidth;
        const unit = units[index];
        const offset = unit.offsetLeft + unit.offsetWidth / 2 - track.offsetWidth / 2;
        const target = hallWidth < 1180 ? hallWidth * 0.34 : hallWidth * 0.36;
        return target - hallWidth / 2 - offset;
      };

      // Mirrors the timeline below: an opening hold, then MOVE + HOLD per door.
      const total = HOLD + (MOVE + HOLD) * (count - 1);
      const snapPoints = units.map((_, i) => (HOLD / 2 + i * SLOT) / total);
      const thresholds = units.slice(0, -1).map((_, i) => HOLD / 2 + i * SLOT + SLOT / 2);

      gsap.set(track, { x: positionFor(0) });
      let currentActive = 0;

      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 0.9 * count + 180)}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const time = self.progress * total;
            let index = 0;
            for (let i = 0; i < thresholds.length; i++) {
              if (time >= thresholds[i]) index = i + 1;
            }
            if (index !== currentActive) {
              currentActive = index;
              setActive(index);
              setOverActiveDoor(false);
            }
          },
        },
      });

      timeline.to({}, { duration: HOLD });
      for (let i = 1; i < count; i++) {
        const target = i;
        timeline.to(track, { x: () => positionFor(target), duration: MOVE }).to({}, { duration: HOLD });
      }

      const unregisterSnap = registerSnapZone({
        id: "work",
        getRange: () =>
          timeline.scrollTrigger
            ? { start: timeline.scrollTrigger.start, end: timeline.scrollTrigger.end }
            : null,
        points: snapPoints,
        duration: 0.55,
      });

      setActive(0);
      return () => {
        unregisterSnap();
        gsap.set(track, { clearProps: "transform" });
      };
    }, root);

    return () => mm.revert();
  }, []);

  const handleHallMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const hall = hallRef.current;
    const cursor = cursorRef.current;
    if (!hall || !cursor) return;
    if (event.pointerType === "touch") return;
    const rect = hall.getBoundingClientRect();
    cursor.style.left = `${event.clientX - rect.left}px`;
    cursor.style.top = `${event.clientY - rect.top}px`;
    // The doors slide under a still pointer while scrolling, so check on every
    // move whether the pointer is actually over whichever door is active now.
    const target = event.target as HTMLElement;
    const doorway = target.closest<HTMLElement>(".doorway");
    const unit = doorway?.closest<HTMLElement>(".unit");
    setOverActiveDoor(Boolean(unit && unit.dataset.active === "true"));
  };

  const current = projects[active];
  const count = projects.length;

  return (
    <section id="work" className="doors" ref={rootRef} aria-label="Selected work">
      <StaticDoors />

      <div className="doors-enhanced">
        <div className="doors-stage" ref={stageRef}>
          <div className="doors-head">
            <p className="eyebrow-dot" style={{ justifyContent: "center" }}>
              <span className="pulse-dot" aria-hidden="true" />
              Selected work · Choose one to step through
            </p>
            <h2 className="display" style={{ marginTop: 14 }}>
              Choose a <span className="dim">door.</span>
            </h2>
          </div>

          <div
            className="hall"
            ref={hallRef}
            onPointerMove={handleHallMove}
            onPointerLeave={() => setOverActiveDoor(false)}
          >
            <div className="wall-light" aria-hidden="true" />
            <div className="wall-floor" aria-hidden="true" />

            <div className="wall-track">
              <div className="wall-doors" ref={trackRef}>
                {projects.map((project, index) => {
                  const isActive = active === index;
                  const isOpening = opening === index;
                  return (
                    <div
                      key={project.slug}
                      className={`unit${isOpening ? " is-open" : ""}`}
                      data-color={project.door}
                      data-active={isActive ? "true" : "false"}
                    >
                      <div className="casing">
                        <button
                          type="button"
                          className="doorway"
                          onClick={() => openDoor(index)}
                          onPointerEnter={() => router.prefetch(`/projects/${project.slug}`)}
                          onFocus={() => {
                            if (isActive) {
                              cursorRef.current?.style.setProperty("left", "50%");
                              cursorRef.current?.style.setProperty("top", "50%");
                              setOverActiveDoor(true);
                            }
                          }}
                          onBlur={() => setOverActiveDoor(false)}
                          aria-label={`Open door ${index + 1}: ${project.title} — ${project.tagline}`}
                        >
                          <span className="doorway-light" aria-hidden="true" />
                          <span className="door">
                            <span className="door-plate">
                              <i>{String(index + 1).padStart(2, "0")}</i>
                              {project.plate}
                            </span>
                            <span className="door-handle" aria-hidden="true" />
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              ref={cursorRef}
              className={`door-cursor${overActiveDoor ? " is-on" : ""}`}
              aria-hidden="true"
            >
              Open door →
            </div>

            <div className="dinfo" aria-live="polite">
              <SpotlightCard
                key={current.slug}
                className="dinfo-card"
                spotlightColor="rgba(240, 163, 94, 0.55)"
                intensity={0.16}
                spotlightSize={260}
                softness={0.75}
                borderGlow={0.5}
                theme="dark"
              >
                <div className="dinfo-idx mono">
                  <span>
                    Door {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                  </span>
                  <i aria-hidden="true" />
                </div>
                <h3 className="display">{current.title}</h3>
                <p className="dinfo-sub">{current.tagline}</p>
                <ul>
                  {current.bullets.slice(0, 2).map((bullet) => (
                    <li key={bullet}>
                      <CircleCheck size={15} aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <div className="dinfo-dots" aria-hidden="true">
                  {projects.map((p, i) => (
                    <span key={p.slug} className={i === active ? "is-on" : undefined} />
                  ))}
                </div>
                <a
                  href={`/projects/${current.slug}`}
                  className="dinfo-cta"
                  onClick={(event) => {
                    event.preventDefault();
                    openDoor(active);
                  }}
                >
                  Step through to {current.plate}
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </SpotlightCard>
            </div>

            <div className="doors-hint mono" aria-hidden="true">
              Scroll to walk the hall · Click a door to open it
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
