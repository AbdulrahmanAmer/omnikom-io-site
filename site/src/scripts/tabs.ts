/** Tabs (WAI-ARIA tabs pattern): role=tablist / tab / tabpanel, aria-selected, aria-controls, click and arrow keys (Home / End too).
    Markup comes ready for JS-off: the first tab is selected, the other panels carry the hidden attribute (their text stays in the HTML). */
document.querySelectorAll<HTMLElement>("[data-tabs]").forEach((root) => {
  const list = root.querySelector<HTMLElement>('[role="tablist"]');
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls") ?? ""));
  const vertical = list.getAttribute("aria-orientation") === "vertical";
  const select = (i: number, focus: boolean) => {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const p = panels[j];
      if (p) p.hidden = !on;
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i, false));
    t.addEventListener("keydown", (e) => {
      const next = vertical ? "ArrowDown" : "ArrowRight";
      const prev = vertical ? "ArrowUp" : "ArrowLeft";
      let to = -1;
      if (e.key === next) to = (i + 1) % tabs.length;
      else if (e.key === prev) to = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = tabs.length - 1;
      if (to >= 0) {
        e.preventDefault();
        select(to, true);
      }
    });
  });
});

export {};
