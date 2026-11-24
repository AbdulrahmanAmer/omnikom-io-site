/** Phone menu. Without JS the nav is simply shown (the button is CSS-hidden unless html.js). */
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

export {};
