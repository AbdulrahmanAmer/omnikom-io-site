/** Phone menu and the "Who we help" panel. Vanilla, no animation: the panel opens and closes at once.
    Without JS the phone nav is simply shown (the button is CSS-hidden unless html.js) and the desktop panel opens on hover or focus (CSS, html.no-js). */
const btn = document.querySelector<HTMLButtonElement>(".menu-btn");
const nav = document.getElementById("site-nav");
if (btn && nav) {
  const set = (open: boolean) => {
    btn.setAttribute("aria-expanded", String(open));
    nav.toggleAttribute("data-open", open);
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
      set(false);
      btn.focus();
    }
  });
  nav.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) set(false);
  });
}

const mega = document.querySelector<HTMLElement>(".mega");
const trigger = mega?.querySelector<HTMLButtonElement>(".mega__btn");
if (mega && trigger) {
  const open = () => trigger.getAttribute("aria-expanded") === "true";
  const hover = window.matchMedia("(hover: hover) and (min-width: 1040px)").matches;
  const set = (on: boolean) => trigger.setAttribute("aria-expanded", String(on));
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    // with a pointer the panel is already open from the hover, so a click keeps it open; Escape or leaving closes it
    set(hover && e.detail > 0 ? true : !open());
  });
  document.addEventListener("click", (e) => {
    if (!(e.target as Element).closest(".mega")) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open()) {
      set(false);
      trigger.focus();
    }
  });
  mega.addEventListener("focusout", (e) => {
    const to = (e as FocusEvent).relatedTarget as Node | null;
    if (to && !mega.contains(to)) set(false);
  });
  if (hover) {
    mega.addEventListener("mouseenter", () => set(true));
    mega.addEventListener("mouseleave", () => set(false));
  }
}

export {};
