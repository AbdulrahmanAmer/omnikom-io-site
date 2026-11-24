/**
 * Mark motion (port of the useLayoutEffect logic in design-farm ui/brand/OmnikomMark.tsx). Only adds and removes
 * classes; the motion is CSS (src/styles/mark.css). Never reads layout, so it can never force a reflow (PEWP WG-4):
 * the farm's restart() helper read getBoundingClientRect after a class change; here a replay simply re-adds a class
 * that was removed when the previous run settled, frames earlier.
 * Does nothing under prefers-reduced-motion: reduce, so every mark stays still and fully visible.
 */
const RING_EVERY_MS = 6000;
const RING_FIRST_DELAY_MS = 800;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls done() each time no animation inside el is still running. */
function whenSettled(el: Element, done: () => void) {
  el.addEventListener("animationend", () => {
    if (!el.getAnimations({ subtree: true }).some((a) => a.playState === "running")) done();
  });
}

/** Plays once when it comes into view: intro marks and peeks. The element was armed (parts hidden) before first paint. */
function playOnce(el: Element, threshold: number, rootMargin = "0px") {
  el.classList.add("is-armed");
  whenSettled(el, () => el.classList.remove("is-playing"));
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      el.classList.remove("is-armed");
      el.classList.add("is-playing");
    },
    { threshold, rootMargin },
  );
  io.observe(el);
}

function ringing(el: Element) {
  let timer = 0;
  let inView = false;
  let last = -Infinity;
  const ring = () => {
    last = performance.now();
    el.classList.add("is-playing");
  };
  const schedule = (firstDelay: number) => {
    window.clearTimeout(timer);
    const wait = Math.max(firstDelay, last + RING_EVERY_MS - performance.now());
    timer = window.setTimeout(() => inView && ring(), wait);
  };
  whenSettled(el, () => {
    el.classList.remove("is-playing");
    if (inView) schedule(0);
  });
  new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) schedule(last === -Infinity ? RING_FIRST_DELAY_MS : 0);
      else window.clearTimeout(timer);
    },
    { threshold: 0.6 },
  ).observe(el);
}

if (!reduce && "IntersectionObserver" in window) {
  document.querySelectorAll(".ds-mark--intro").forEach((el) => playOnce(el, 0.4));
  document.querySelectorAll(".ds-mark--ringing").forEach(ringing);
  document.querySelectorAll(".ds-mark-peek:not(.ds-mark-peek--still)").forEach((el) => playOnce(el, 0.25, "0px 0px -8% 0px"));
}

export {};
