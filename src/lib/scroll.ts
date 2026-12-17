import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;

/**
 * A scroll zone (a pinned section) that settles on one of its snap points
 * once the visitor stops scrolling. Snapping is driven through Lenis itself
 * rather than ScrollTrigger's built-in snap, which fights Lenis over scrollTop.
 */
export type SnapZone = {
  /** Section id, so navigation can land directly on the first snap point. */
  id: string;
  getRange: () => { start: number; end: number } | null;
  /** Progress values between 0 and 1. */
  points: number[];
  duration?: number;
};

const snapZones = new Set<SnapZone>();

export function registerSnapZone(zone: SnapZone) {
  snapZones.add(zone);
  return () => {
    snapZones.delete(zone);
  };
}

export function getSnapZones() {
  return snapZones;
}

export function registerLenis(lenis: Lenis | null) {
  lenisInstance = lenis;
}

export function getLenis() {
  return lenisInstance;
}

export function lockScroll(locked: boolean) {
  if (!lenisInstance) {
    document.documentElement.style.overflow = locked ? "hidden" : "";
    return;
  }
  if (locked) lenisInstance.stop();
  else lenisInstance.start();
}

export function scrollToY(y: number, duration = 1.15) {
  if (lenisInstance) {
    lenisInstance.scrollTo(y, { duration });
    return;
  }
  window.scrollTo({ top: y, behavior: "smooth" });
}

/**
 * Scroll to a page section. Pinned sections (doors, journey) land on their first
 * snap point so the visitor arrives with the stage already pinned; every other
 * section lands just below the fixed header.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  for (const zone of snapZones) {
    if (zone.id !== id) continue;
    const range = zone.getRange();
    if (range && range.end > range.start) {
      const first = zone.points[0] ?? 0;
      scrollToY(range.start + first * (range.end - range.start));
      return;
    }
  }
  scrollToId(id, -84);
}

export function scrollToYImmediate(y: number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(y, { immediate: true, force: true });
    return;
  }
  window.scrollTo(0, y);
}

export function scrollToId(id: string, offset = -84) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { offset, duration: 1.15 });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: "smooth" });
}
