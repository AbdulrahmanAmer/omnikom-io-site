import type { Item, Section } from "./schema";
import { gate, sectionTexts, type Gate } from "./claims";

/** Items that may render, each with its gate. Production drops items whose claim is not approved. */
export function visibleItems(items: Item[] | undefined): Array<{ item: Item; gate: Gate; index: number }> {
  return (items ?? [])
    .map((item, index) => ({ item, index, gate: gate([item.claim], [item.title, item.body]) }))
    .filter((x) => x.gate.show);
}

/**
 * Does this section render anything in this build? False when the section-level claim gate hides it, OR when it is
 * orphaned: no lede, no body and no visible item (nor comparison rows) is left after claim gating, so only a heading
 * and a button would remain (contract ruling 17:22: orphaned sections are omitted). Never omits the page's H1 section,
 * nor gaps (they have their own preview-only renderer) nor the lead form.
 */
export function sectionRenders(s: Section): boolean {
  if (s.kind === "gap") return true;
  if (!gate(s.claims, sectionTexts(s)).show) return false;
  if (s.h1 || s.kind === "form" || s.kind === "page-hero" || s.kind === "hero-flow") return true;
  const hasLede = !!s.lede?.trim();
  const hasBody = (s.body ?? []).some((b) => b.trim());
  const hasItems = visibleItems(s.items).length > 0;
  const hasRows = (s.rows ?? []).length > 0;
  return hasLede || hasBody || hasItems || hasRows;
}
