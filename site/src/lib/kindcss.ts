/**
 * Per-page section CSS (PEWP WG-2: unused CSS under 8 KiB gzip per page). Each section kind's CSS lives in
 * src/styles/kinds/<kind>.css and is printed in the <head> of the pages that render that kind, and only those.
 * The form kind's sheet is components/sections/Form.css (B1's), so only /contact/ prints it.
 * ?inline gives the processed (and, in the production build, minified) CSS as a string; Astro does not bundle it.
 */
import audienceGrid from "../styles/kinds/audience-grid.css?inline";
import cards from "../styles/kinds/cards.css?inline";
import checklist from "../styles/kinds/checklist.css?inline";
import comparison from "../styles/kinds/comparison.css?inline";
import ctaBand from "../styles/kinds/cta-band.css?inline";
import faq from "../styles/kinds/faq.css?inline";
import gap from "../styles/kinds/gap.css?inline";
import heroFlow from "../styles/kinds/hero-flow.css?inline";
import pageHero from "../styles/kinds/page-hero.css?inline";
import price from "../styles/kinds/price.css?inline";
import prose from "../styles/kinds/prose.css?inline";
import seatSelector from "../styles/kinds/seat-selector.css?inline";
import steps from "../styles/kinds/steps.css?inline";
import form from "../components/sections/Form.css?inline";

const BY_KIND: Record<string, string> = {
  "audience-grid": audienceGrid,
  "cards": cards,
  "checklist": checklist,
  "comparison": comparison,
  "cta-band": ctaBand,
  "faq": faq,
  "gap": gap,
  "hero-flow": heroFlow,
  "page-hero": pageHero,
  "price": price,
  "prose": prose,
  "seat-selector": seatSelector,
  "steps": steps,
  "form": form,
};

/** The CSS for these section kinds, once each, in a fixed order (so two builds are identical). */
export function cssForKinds(kinds: Iterable<string>): string {
  const used = new Set(kinds);
  return Object.keys(BY_KIND)
    .filter((k) => used.has(k))
    .map((k) => BY_KIND[k])
    .join("\n");
}
