import { loadPages } from "./pages";
/** "Included with every caller" has one source: the pricing page #price list (owner 2026-11-24 11:46: the price cards show what is
    included). A price section opts in with "includes": true; every line keeps its own claim, so production shows only approved lines. */
export async function includedList() {
  const pages = await loadPages();
  const s = pages.find((p) => p.page.path === "/pricing/")?.page.sections.find((x) => x.id === "price");
  if (!s?.items?.length) throw new Error("includes: /pricing/ #price has no items");
  return { label: s.body?.[0], items: s.items };
}
