"use client";

import { useEffect, useRef, useState } from "react";
import { THEME_EVENT, toggleTheme } from "@/lib/theme";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type Geometry = {
  W: number;
  H: number;
  AX: number;
  REST: number;
  MAX_PULL: number;
};

// Compact screens hang a shorter cord in the header row (between the menu
// button and the clock); desktop keeps the long cord in the top-right corner.
const MOBILE_GEO: Geometry = { W: 104, H: 220, AX: 52, REST: 38, MAX_PULL: 82 };
const DESKTOP_GEO: Geometry = { W: 104, H: 280, AX: 52, REST: 150, MAX_PULL: 66 };

/**
 * A canvas-drawn pull cord hanging from the top edge.
 * Drag the knob down (or press Enter / Space) to flip between dark and light.
 * The animation loop is demand-driven: it only runs while the cord is moving.
 */
export default function Cord() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 899px)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCompact(query.matches);
    const onChange = () => setCompact(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { W, H, AX, REST, MAX_PULL } = compact ? MOBILE_GEO : DESKTOP_GEO;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let y = REST;
    let vy = 0;
    let targetY = REST;
    let dragging = false;
    let startY = 0;
    let startX = 0;
    let sway = 0;
    let swayTarget = 0;
    let flash = 0;
    let raf = 0;
    let lastTs = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const kx = AX + sway;
      const ky = y;

      // --- top plate ---
      ctx.save();
      ctx.fillStyle = "#2b2219";
      ctx.strokeStyle = "rgba(243, 234, 217, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(AX - 13, -6, 26, 16, 5);
      ctx.fill();
      ctx.stroke();

      // small screw
      ctx.fillStyle = "rgba(243, 234, 217, 0.35)";
      ctx.beginPath();
      ctx.arc(AX, 3, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // --- rope (shadow + main + highlight) ---
      const midX = AX + sway * 0.22;
      const midY = -4 + (ky + 4) * 0.55;
      ctx.save();
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(AX, -4);
      ctx.quadraticCurveTo(midX + 2.5, midY, kx + 1.5, ky);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      ctx.lineWidth = 4.6;
      ctx.stroke();

      const ropeGrad = ctx.createLinearGradient(AX, 0, kx, ky);
      ropeGrad.addColorStop(0, "#8a6a44");
      ropeGrad.addColorStop(0.55, "#c49a62");
      ropeGrad.addColorStop(1, "#e0b67a");
      ctx.beginPath();
      ctx.moveTo(AX, -4);
      ctx.quadraticCurveTo(midX, midY, kx, ky);
      ctx.strokeStyle = ropeGrad;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // twisted-fibre ticks along the rope
      const steps = 7;
      ctx.strokeStyle = "rgba(60, 38, 16, 0.35)";
      ctx.lineWidth = 1.2;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const ix = (1 - t) * (1 - t) * AX + 2 * (1 - t) * t * midX + t * t * kx;
        const iy = (1 - t) * (1 - t) * -4 + 2 * (1 - t) * t * midY + t * t * ky;
        ctx.beginPath();
        ctx.moveTo(ix - 2.2, iy - 1);
        ctx.lineTo(ix + 2.2, iy + 1.4);
        ctx.stroke();
      }
      ctx.restore();

      // --- knob glow ---
      if (flash > 0.01) {
        const radius = 22 + (1 - flash) * 26;
        const glow = ctx.createRadialGradient(kx, ky + 12, 2, kx, ky + 12, radius);
        glow.addColorStop(0, `rgba(240, 163, 94, ${0.55 * flash})`);
        glow.addColorStop(1, "rgba(240, 163, 94, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(kx, ky + 12, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- knob (turned wood pull) ---
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;

      const wood = ctx.createRadialGradient(kx - 5, ky + 7, 2, kx, ky + 13, 22);
      wood.addColorStop(0, "#ffe4b0");
      wood.addColorStop(0.4, "#e6aa5f");
      wood.addColorStop(0.8, "#b3742f");
      wood.addColorStop(1, "#7e4d1e");

      // collar / neck
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.roundRect(kx - 6.5, ky - 3, 13, 15, 4);
      ctx.fill();

      // bulb
      ctx.beginPath();
      ctx.ellipse(kx, ky + 13, 13, 15.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = wood;
      ctx.fill();
      ctx.restore();

      // groove ring
      ctx.save();
      ctx.strokeStyle = "rgba(70, 38, 12, 0.6)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(kx - 7, ky + 2.5);
      ctx.quadraticCurveTo(kx, ky + 5.5, kx + 7, ky + 2.5);
      ctx.stroke();

      // highlight
      ctx.fillStyle = "rgba(255, 246, 224, 0.5)";
      ctx.beginPath();
      ctx.ellipse(kx - 4.6, ky + 8, 2.6, 5.6, -0.32, 0, Math.PI * 2);
      ctx.fill();

      // bottom cap line
      ctx.strokeStyle = "rgba(70, 38, 12, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(kx, ky + 13, 12.6, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      ctx.restore();
    };

    const settled = () =>
      !dragging &&
      Math.abs(y - REST) < 0.06 &&
      Math.abs(vy) < 0.06 &&
      Math.abs(sway) < 0.06 &&
      flash < 0.004;

    const step = (speed: number) => {
      if (dragging) {
        const k = reduce ? 1 : 0.35;
        y += (targetY - y) * (1 - Math.pow(1 - k, speed));
        sway += (swayTarget - sway) * (1 - Math.pow(0.82, speed));
      } else if (reduce) {
        y = REST;
        vy = 0;
        sway = 0;
        flash = 0;
      } else {
        // spring back to rest
        vy += (REST - y) * 0.16 * speed;
        vy *= Math.pow(0.8, speed);
        y += vy * speed;
        sway += (0 - sway) * (1 - Math.pow(0.82, speed));
      }
      if (!reduce) {
        flash *= Math.pow(0.945, speed);
        if (flash < 0.004) flash = 0;
      }
      if (Math.abs(y - REST) < 0.05 && Math.abs(vy) < 0.05) {
        y = REST;
        vy = 0;
      }
      if (Math.abs(sway) < 0.05) sway = 0;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = lastTs ? Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000)) : 1 / 60;
      lastTs = now;
      step(dt * 60);
      draw();
      if (settled()) {
        lastTs = 0;
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (raf || settled()) return;
      lastTs = 0;
      raf = window.requestAnimationFrame(tick);
    };

    const triggerToggle = () => {
      toggleTheme();
      if (reduce) {
        y = REST;
        vy = 0;
        sway = 0;
        flash = 0;
        draw();
        return;
      }
      flash = 1;
      vy += 1.6;
      kick();
    };

    const onTheme = () => {
      if (reduce) return;
      flash = 1;
      kick();
    };
    window.addEventListener(THEME_EVENT, onTheme);

    // First static frame so the cord is visible before any interaction.
    draw();

    // --- pointer interaction ---
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      startY = event.clientY;
      startX = event.clientX;
      targetY = y;
      swayTarget = 0;
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
      kick();
    };

    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dy = clamp(event.clientY - startY, 0, MAX_PULL);
      targetY = REST + dy;
      swayTarget = reduce ? 0 : clamp((event.clientX - startX) * 0.14, -12, 12);
      kick();
    };

    const onUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        button.releasePointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
      const pulled = Math.max(y, targetY) - REST;
      targetY = REST;
      swayTarget = 0;
      if (pulled > 24) {
        triggerToggle();
      } else if (reduce) {
        y = REST;
        draw();
      } else {
        vy += 1.2;
      }
      kick();
    };

    const onCancel = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        button.releasePointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
      targetY = REST;
      swayTarget = 0;
      if (reduce) {
        y = REST;
        draw();
      } else {
        vy += 0.4;
      }
      kick();
    };

    button.addEventListener("pointerdown", onDown);
    button.addEventListener("pointermove", onMove);
    button.addEventListener("pointerup", onUp);
    button.addEventListener("pointercancel", onCancel);

    const keyHandler = (event: KeyboardEvent) => {
      if (event.target !== button) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        triggerToggle();
      }
    };
    button.addEventListener("keydown", keyHandler);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(THEME_EVENT, onTheme);
      button.removeEventListener("pointerdown", onDown);
      button.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerup", onUp);
      button.removeEventListener("pointercancel", onCancel);
      button.removeEventListener("keydown", keyHandler);
    };
  }, [compact]);

  return (
    <>
      <canvas ref={canvasRef} className="cord-cv" aria-hidden="true" />
      <button
        ref={buttonRef}
        type="button"
        className="cord-hit"
        aria-label="Pull the cord to switch between dark and light theme"
        title="Pull the cord to switch the theme"
      />
    </>
  );
}
