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

  const apply = () => {
    frame = 0;
    const e = last;
    const target = e?.target instanceof Element ? e.target : null;
    const cell = target?.closest<HTMLElement>(".ds-lift-grid__cell") ?? null;
    const nextCard = cell?.querySelector<HTMLElement>(":scope > .ds-lift-card") ?? null;
    const nextBtn = target?.closest<HTMLElement>(".ds-btn.ds-press") ?? null;
    // Reads first (the cell never moves; the button is measured from where it rests) ...
    const cellBox = e && cell && nextCard ? cell.getBoundingClientRect() : null;
    const btnBox = e && nextBtn ? nextBtn.getBoundingClientRect() : null;
    const pull = nextBtn === btn ? btnPull : { x: 0, y: 0 };
    // ... then writes.
    if (card !== nextCard) clear(card, CARD_VARS);
    if (btn !== nextBtn) clear(btn, BTN_VARS);
    card = nextCard;
    btn = nextBtn;
    btnPull = pull;
    if (!e) return;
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
