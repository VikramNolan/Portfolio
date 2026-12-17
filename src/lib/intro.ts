export const INTRO_KEY = "vikram-intro";
export const INTRO_EVENT = "vikram:intro-done";
export const INTRO_REVEAL_EVENT = "vikram:intro-reveal";

export function markIntroSeen() {
  document.documentElement.dataset.intro = "seen";
  try {
    window.sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(INTRO_EVENT));
}

/** Fired when the preloader curtain starts to part, so the page can animate in behind it. */
export function markIntroReveal() {
  window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
}

/** Run a callback when the intro starts revealing the page (or immediately if there is no intro). */
export function whenIntroDone(callback: () => void): () => void {
  if (document.documentElement.dataset.intro === "seen") {
    callback();
    return () => {};
  }
  let fired = false;
  const run = () => {
    if (fired) return;
    fired = true;
    callback();
  };
  window.addEventListener(INTRO_REVEAL_EVENT, run, { once: true });
  window.addEventListener(INTRO_EVENT, run, { once: true });
  return () => {
    window.removeEventListener(INTRO_REVEAL_EVENT, run);
    window.removeEventListener(INTRO_EVENT, run);
  };
}
