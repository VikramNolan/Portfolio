"use client";

import { useEffect, useRef } from "react";
import { THEME_EVENT, toggleTheme } from "@/lib/theme";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * A canvas-drawn pull cord hanging from the top-right corner.
 * Drag the knob down (or press Enter / Space) to flip between dark and light.
 */
export default function Cord() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const W = 88;
    const H = 230;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);

    const AX = 44;
    const REST = 150;
    const MAX_PULL = 74;

    let y = REST;
    let vy = 0;
    let targetY = REST;
    let dragging = false;
    let startY = 0;
    let startX = 0;
    let sway = 0;
    let swayVel = 0;
    let swayTarget = 0;
    let flash = 0;
    let raf = 0;
    const t0 = performance.now();

    const triggerToggle = () => {
      toggleTheme();
      flash = 1;
    };

    const onTheme = () => {
      flash = 1;
    };
    window.addEventListener(THEME_EVENT, onTheme);

    const draw = (now: number) => {
      const time = (now - t0) / 1000;

      // --- physics ---
      if (dragging) {
        const k = reduce ? 1 : 0.35;
        y += (targetY - y) * k;
        sway += (swayTarget - sway) * (reduce ? 1 : 0.18);
      } else {
        // spring back to rest
        vy += (REST - y) * 0.16;
        vy *= 0.8;
        y += vy;
        const idle = reduce ? 0 : Math.sin(time * 1.05) * 1.5;
        swayVel += (idle - sway) * 0.028;
        swayVel *= 0.93;
        sway += swayVel;
      }
      flash *= 0.945;
      if (flash < 0.005) flash = 0;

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

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);

    // --- pointer interaction ---
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      startY = event.clientY;
      startX = event.clientX;
      swayTarget = 0;
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
    };

    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dy = clamp(event.clientY - startY, 0, MAX_PULL);
      targetY = REST + dy;
      swayTarget = clamp((event.clientX - startX) * 0.14, -12, 12);
    };

    const onUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        button.releasePointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
      const pulled = y - REST;
      targetY = REST;
      swayTarget = 0;
      if (pulled > 26) {
        triggerToggle();
      } else {
        vy += 0.6;
      }
    };

    button.addEventListener("pointerdown", onDown);
    button.addEventListener("pointermove", onMove);
    button.addEventListener("pointerup", onUp);
    button.addEventListener("pointercancel", onUp);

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
      button.removeEventListener("pointercancel", onUp);
      button.removeEventListener("keydown", keyHandler);
    };
  }, []);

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
