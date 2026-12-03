// Phone tap targets: every link, button and summary in the header and in the open phone menu (each accordion opened)
// is at least 44 by 44 px at 390 px width. Used by deploy/e2e-form.mjs.
export const MIN_TAP = 44;

export async function measureTapTargets(browser, base) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await ctx.newPage();
    await page.goto(base + "/", { waitUntil: "load" });
    await page.locator(".mobile-nav > summary").click();
    const groups = page.locator(".mobile-nav-group > summary");
    for (let i = 0; i < (await groups.count()); i++) await groups.nth(i).click();
    await page.waitForTimeout(300);
    return await page.evaluate((min) => {
      const shown = (e) =>
        e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
      const all = [
        ...document.querySelectorAll(".site-header a, .site-header button, .site-header summary"),
      ].filter(shown);
      const small = all
        .map((e) => {
          const r = e.getBoundingClientRect();
          return {
            text: (e.textContent || e.getAttribute("aria-label") || "")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 34),
            w: Math.round(r.width * 10) / 10,
            h: Math.round(r.height * 10) / 10,
          };
        })
        .filter((t) => t.w < min || t.h < min);
      return { count: all.length, small };
    }, MIN_TAP);
  } finally {
    await ctx.close();
  }
}
