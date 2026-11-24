/** Phone menu. Without JS the nav is simply shown (the button is CSS-hidden unless html.js). Also the condensed-header fallback:
    browsers with CSS scroll timelines do it in CSS; the others get a class toggled by an IntersectionObserver on a sentinel at the page
    top (no scroll handler, no layout reads). */
const btn = document.querySelector<HTMLButtonElement>(".site-menu-btn");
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

const header = document.querySelector<HTMLElement>(".site-header");
const sentinel = document.querySelector(".site-header__sentinel");
const noTimeline = !(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
if (header && sentinel && noTimeline && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => header.classList.toggle("is-condensed", !e.isIntersecting), { threshold: 0 }).observe(sentinel);
}

export {};
