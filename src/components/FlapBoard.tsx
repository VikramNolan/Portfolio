"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type FlapBoardProps = {
  words: string[];
};

/** Split-flap board: cycles through phrases with a staggered cell flip. */
export default function FlapBoard({ words }: FlapBoardProps) {
  const maxLen = useMemo(() => Math.max(...words.map((w) => w.length)), [words]);
  const [display, setDisplay] = useState(() => (words[0] ?? "").padEnd(maxLen, " "));
  const [flipping, setFlipping] = useState<boolean[]>(() => Array(maxLen).fill(false));
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => {
      query.removeEventListener("change", onChange);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, []);

  useEffect(() => {
    if (!inView || reduced || words.length < 2) return;
    const cycle = window.setTimeout(() => {
      const nextIndex = (index + 1) % words.length;
      const next = words[nextIndex].padEnd(maxLen, " ").slice(0, maxLen);
      const prev = display.padEnd(maxLen, " ").slice(0, maxLen);
      let delay = 0;

      for (let i = 0; i < maxLen; i++) {
        if (prev[i] === next[i]) continue;
        delay += 42;
        const cell = i;
        const id = window.setTimeout(() => {
          setDisplay((current) => {
            const chars = current.padEnd(maxLen, " ").split("");
            chars[cell] = next[cell];
            return chars.join("");
          });
          setFlipping((current) => {
            const copy = [...current];
            copy[cell] = true;
            return copy;
          });
          const endId = window.setTimeout(() => {
            setFlipping((current) => {
              const copy = [...current];
              copy[cell] = false;
              return copy;
            });
          }, 340);
          timers.current.push(endId);
        }, delay);
        timers.current.push(id);
      }

      setIndex(nextIndex);
    }, 3400);

    return () => window.clearTimeout(cycle);
  }, [index, inView, reduced, display, maxLen, words]);

  return (
    <div className="flap-row" ref={wrapRef}>
      <div className="flap-board" aria-hidden="true">
        {Array.from({ length: maxLen }).map((_, i) => {
          const ch = display[i] ?? " ";
          const blank = ch === " " || ch === "\u00A0";
          return (
            <span key={i} className={`flap-cell${blank ? " is-blank" : ""}`}>
              <span className={`flap-inner${flipping[i] ? " is-flipping" : ""}`}>
                {blank ? "" : ch}
              </span>
            </span>
          );
        })}
      </div>
      <span className="flap-count" aria-hidden="true">
        {String(index + 1).padStart(2, "0")} / {String(words.length).padStart(2, "0")}
      </span>
      <span className="sr-only">
        I build {words.map((w) => w.toLowerCase()).join(", ")}.
      </span>
    </div>
  );
}
