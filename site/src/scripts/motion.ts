/**
 * Scroll reveal and pointer physics (port of design-farm ui/motion/Motion.tsx: useReveal + usePointerPhysics).
 * - Progressive: nothing is hidden until this runs; under prefers-reduced-motion it never arms, so nothing is hidden.
 * - PEWP WG-4: the reveal never reads layout (IntersectionObserver only). Pointer physics reads every rect it needs
 *   first, then writes CSS variables, once per animation frame.
 */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function reveal(root: HTMLElement) {
  const items = Array.from(root.querySelectorAll<HTMLElement>(".ds-reveal"));
  if (!items.length) return;
  root.classList.add("is-armed");
  const io = new IntersectionObserver(
    (entries) => {
      const groups = new Map<Element | null, HTMLElement[]>();
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        io.unobserve(el);
        groups.set(el.parentElement, [...(groups.get(el.parentElement) ?? []), el]);
      }
      for (const group of groups.values()) {
        group.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        group.forEach((el, i) => {
          el.style.setProperty("--ds-reveal-i", String(i));
          el.classList.add("is-revealed");
        });
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  items.forEach((el) => io.observe(el));
}

const CARD_VARS = ["--ds-card-rx", "--ds-card-ry", "--ds-card-sx", "--ds-card-sy"];
const BTN_VARS = ["--ds-mag-x", "--ds-mag-y"];
const SHADOW_SHIFT = 6;
const MAGNET_FOLLOW = 0.3;
/* Site cards get the lift grid's hover motion without its cell markup (owner 2026-11-24 09:55: the design's card hover motion was
   not used). The card under the pointer gets .is-lifted; it keeps it while the pointer is inside the card's RESTING box, so the lift
   can never pull the card out from under the pointer (the cell's job in the lift grid). Cards beside it in its row get .is-nudged
   and --ds-card-x, pushed away from it. Wide cards lean less, so a 1040px card does not swing at its edges. */
const LIFT = ".ds-bento__tile, .ds-flow__card, .aud-card, .ds-stats__tile, .ds-price";
const LEAN_FULL_WIDTH = 380;
type Box = { l: number; t: number; r: number; b: number; w: number; h: number };
/** The card's layout box in page coordinates, ignoring its own transform (offsets are untransformed). */
const restBox = (el: HTMLElement): Box => {
  const op = el.offsetParent as HTMLElement | null;
  const pr = op ? op.getBoundingClientRect() : { left: -window.scrollX, top: -window.scrollY };
  const l = pr.left + window.scrollX + (op?.clientLeft ?? 0) + el.offsetLeft;
  const t = pr.top + window.scrollY + (op?.clientTop ?? 0) + el.offsetTop;
  return { l, t, r: l + el.offsetWidth, b: t + el.offsetHeight, w: el.offsetWidth, h: el.offsetHeight };
};

function pointerPhysics(root: HTMLElement) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const css = getComputedStyle(root);
  const tiltMax = parseFloat(css.getPropertyValue("--ds-tilt-max")) || 0;
  const magnet = parseFloat(css.getPropertyValue("--ds-magnet")) || 0;
  const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
  const clear = (el: HTMLElement | null, vars: string[]) => el && vars.forEach((v) => el.style.removeProperty(v));
  let frame = 0;
  let last: PointerEvent | null = null;
  let card: HTMLElement | null = null;
  let btn: HTMLElement | null = null;
  let btnPull = { x: 0, y: 0 };
  const nudge = parseFloat(css.getPropertyValue("--ds-nudge")) || 0;
  let lifted: HTMLElement | null = null;
  let liftRest: Box | null = null;
  let nudged: HTMLElement[] = [];

  const apply = () => {
    frame = 0;
    const e = last;
    // hit-tested at apply time, so a scroll under a still pointer re-targets too
    const target = e ? document.elementFromPoint(e.clientX, e.clientY) : null;
    const cell = target?.closest<HTMLElement>(".ds-lift-grid__cell") ?? null;
    const nextCard = cell?.querySelector<HTMLElement>(":scope > .ds-lift-card") ?? null;
    const nextBtn = target?.closest<HTMLElement>(".ds-btn.ds-press") ?? null;
    // Reads first (the cell never moves; the button is measured from where it rests) ...
    const cellBox = e && cell && nextCard ? cell.getBoundingClientRect() : null;
    const btnBox = e && nextBtn ? nextBtn.getBoundingClientRect() : null;
    const pull = nextBtn === btn ? btnPull : { x: 0, y: 0 };
    const px = e ? e.clientX + window.scrollX : 0;
    const py = e ? e.clientY + window.scrollY : 0;
    let nextLift = e && !cell ? (target?.closest<HTMLElement>(LIFT) ?? null) : null;
    if (e && lifted && liftRest && px >= liftRest.l && px <= liftRest.r && py >= liftRest.t && py <= liftRest.b) nextLift = lifted;
    const nextRest = nextLift && nextLift !== lifted ? restBox(nextLift) : liftRest;
    const row = nextLift && nextLift !== lifted && nextLift.parentElement
      ? Array.from(nextLift.parentElement.children)
          .filter((s): s is HTMLElement => s instanceof HTMLElement && s !== nextLift && s.matches(LIFT))
          .map((s) => [s, restBox(s)] as const)
      : [];
    // ... then writes.
    if (card !== nextCard) clear(card, CARD_VARS);
    if (btn !== nextBtn) clear(btn, BTN_VARS);
    card = nextCard;
    btn = nextBtn;
    btnPull = pull;
    if (lifted !== nextLift) {
      if (lifted) {
        lifted.classList.remove("is-lifted");
        clear(lifted, CARD_VARS);
      }
      nudged.forEach((n) => {
        n.classList.remove("is-nudged");
        n.style.removeProperty("--ds-card-x");
      });
      nudged = [];
      lifted = nextLift;
      liftRest = nextRest;
      if (lifted && liftRest) {
        lifted.classList.add("is-lifted");
        for (const [s, bx] of row) {
          const overlap = Math.min(bx.b, liftRest.b) - Math.max(bx.t, liftRest.t);
          if (overlap < Math.min(bx.h, liftRest.h) / 2) continue;
          s.style.setProperty("--ds-card-x", `${bx.l < liftRest.l ? -nudge : nudge}px`);
          s.classList.add("is-nudged");
          nudged.push(s);
        }
      }
    }
    if (!e) return;
    if (lifted && liftRest) {
      const nx = clamp(((px - liftRest.l) / liftRest.w) * 2 - 1, 1);
      const ny = clamp(((py - liftRest.t) / liftRest.h) * 2 - 1, 1);
      const lean = tiltMax * Math.min(1, LEAN_FULL_WIDTH / liftRest.w);
      lifted.style.setProperty("--ds-card-ry", `${(nx * lean).toFixed(2)}deg`);
      lifted.style.setProperty("--ds-card-rx", `${(-ny * lean).toFixed(2)}deg`);
    }
    if (card && cellBox) {
      const nx = clamp(((e.clientX - cellBox.left) / cellBox.width) * 2 - 1, 1);
      const ny = clamp(((e.clientY - cellBox.top) / cellBox.height) * 2 - 1, 1);
      card.style.setProperty("--ds-card-ry", `${(nx * tiltMax).toFixed(2)}deg`);
      card.style.setProperty("--ds-card-rx", `${(-ny * tiltMax).toFixed(2)}deg`);
      card.style.setProperty("--ds-card-sx", `${(-nx * SHADOW_SHIFT).toFixed(1)}px`);
      card.style.setProperty("--ds-card-sy", `${(-ny * SHADOW_SHIFT).toFixed(1)}px`);
    }
    if (btn && btnBox) {
      const cx0 = btnBox.left + btnBox.width / 2 - btnPull.x;
      const cy0 = btnBox.top + btnBox.height / 2 - btnPull.y;
      btnPull = { x: clamp((e.clientX - cx0) * MAGNET_FOLLOW, magnet), y: clamp((e.clientY - cy0) * MAGNET_FOLLOW, magnet) };
      btn.style.setProperty("--ds-mag-x", `${btnPull.x.toFixed(1)}px`);
      btn.style.setProperty("--ds-mag-y", `${btnPull.y.toFixed(1)}px`);
    }
  };
  root.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    },
    { passive: true },
  );
  window.addEventListener(
    "scroll",
    () => {
      if (last && !frame) frame = requestAnimationFrame(apply);
    },
    { passive: true },
  );
  root.addEventListener("pointerleave", () => {
    last = null;
    if (!frame) frame = requestAnimationFrame(apply);
  });
}

if (!reduce) {
  const root = document.querySelector<HTMLElement>(".ds-reveal-root");
  if (root && "IntersectionObserver" in window) reveal(root);
  pointerPhysics(document.body);
}

export {};
