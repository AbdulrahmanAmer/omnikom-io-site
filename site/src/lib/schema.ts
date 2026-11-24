import { z } from "astro/zod";

/** doc/build/content-contract.md, as a schema. Unknown keys are kept (and warned about by the page template) so a
    contract drift shows up in the build log instead of silently disappearing. */
export const SECTION_KINDS = [
  "hero-flow", "page-hero", "steps", "cards", "checklist", "price", "seat-selector",
  "comparison", "faq", "cta-band", "prose", "form", "audience-grid", "gap",
] as const;
export type SectionKind = (typeof SECTION_KINDS)[number];

const claimId = z.string().regex(/^[A-Z]-\d{2,}$/, "claim ids look like C-07");
/** style: the design page's button for this link (primary = lime, outline, ghost = text link with chevron, inverse = black). Absent = Actions' default. */
export const link = z.object({ label: z.string().min(1), href: z.string().min(1), style: z.enum(["primary", "outline", "ghost", "inverse"]).optional() });
export const item = z.looseObject({
  title: z.string().optional(),
  body: z.string().optional(),
  href: z.string().optional(),
  claim: claimId.optional(),
  /** full-draft contract (main session 2026-11-24): design-farm parts. label = small mono label above a tile/card;
      tags = TagRow chips; list = ChecklistPanel lines; meta = a short line under the title (role, price unit);
      span = bento column span (2..12, of 12); tone = "inverse" for the dark tile; status = proof-slot status text. */
  label: z.string().optional(),
  tags: z.array(z.string()).optional(),
  list: z.array(z.string()).optional(),
  meta: z.string().optional(),
  span: z.number().int().min(1).max(12).optional(),
  tone: z.enum(["default", "inverse"]).optional(),
  status: z.string().optional(),
  /** which design-farm visual a tile shows: checklist (ChecklistPanel from list), tags (TagRow from tags), timeline (TimelineTrack from list) */
  visual: z.enum(["checklist", "tags", "timeline"]).optional(),
  /** titled checklists side by side inside one tile (the inverse "Omnikom runs / Your team runs" tile) */
  groups: z.array(z.object({ title: z.string().optional(), list: z.array(z.string()) })).optional(),
});
export const section = z
  .looseObject({
    kind: z.enum(SECTION_KINDS),
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "section ids are kebab-case"),
    h1: z.boolean().optional(),
    /** Search H1 when it differs from the display line (contract update, main session 16:10): the <h1> holds h1Text in
        the eyebrow style and "heading" renders as the display line in a non-heading element. Only with h1: true. */
    h1Text: z.string().optional(),
    eyebrow: z.string().optional(),
    heading: z.string().optional(),
    /** hero-flow only: the h2 label above the three steps ("Your Team Starts With Three Simple Steps.", v2 L274). Rendered only when the diagram is. */
    stepsHeading: z.string().optional(),
    lede: z.string().optional(),
    body: z.array(z.string()).optional(),
    items: z.array(item).optional(),
    columns: z.array(z.string()).optional(),
    rows: z.array(z.array(z.string())).optional(),
    cta: link.optional(),
    secondaryCta: link.optional(),
    microcopy: z.string().optional(),
    claims: z.array(claimId).optional(),
    src: z.string().optional(),
    gap: z.string().optional(),
    /** full-draft contract: tone = section background (band = dark, paper = light paper); variant = which design-farm
        composition a kind renders as (see doc/build/full-draft-contract.md); copy "new" = words not from the CEO docs
        (verbatim-check reports NEW COPY; preview tags the section for owner review). */
    tone: z.enum(["default", "band", "paper"]).optional(),
    variant: z.string().optional(),
    /** heading alignment; the design page starts the bento heading at the left. "split" (prose, tidy stage 3): heading left, text right */
    align: z.enum(["start", "center", "split"]).optional(),
    /** price only: also list what every caller includes (the pricing page #price list, lib/included.ts) */
    includes: z.boolean().optional(),
    /** caption of the section's main panel (e.g. the ChecklistPanel title "Included with every caller") */
    label: z.string().optional(),
    copy: z.enum(["new"]).optional(),
  })
  .superRefine((s, ctx) => {
    if (s.kind === "gap" && !s.gap) ctx.addIssue({ code: "custom", message: `gap section "${s.id}" needs a "gap" note` });
    if (s.kind !== "gap" && s.gap) ctx.addIssue({ code: "custom", message: `"gap" is for kind=gap only (section "${s.id}")` });
    if ((s.columns || s.rows) && s.kind !== "comparison") ctx.addIssue({ code: "custom", message: `columns/rows are comparison only (section "${s.id}")` });
    if (s.h1Text && !s.h1) ctx.addIssue({ code: "custom", message: `"h1Text" needs "h1": true (section "${s.id}")` });
    if (s.h1 && !s.heading) ctx.addIssue({ code: "custom", message: `h1 section "${s.id}" has no heading` });
  });
export const page = z
  .looseObject({
    id: z.string().min(1),
    path: z.string().regex(/^\/([a-z0-9-]+\/)*$/, "paths start and end with a slash"),
    /** may be empty while the search-data agent has not proposed one: the page H1 stands in and the build warns */
    title: z.string(),
    /** may be empty when the docs give this page no meta description: the tag is then omitted and the build warns */
    description: z.string(),
    /** claim ids the meta description carries (main session 18:47): when any is not APPROVED/REWORDED the production build drops the
     *  doc description and falls back to the first rendering lede sentence (seo.ts), so the meta never says what the page hides. */
    descriptionClaims: z.array(z.string()).optional(),
    /** a verbatim doc sentence carrying only APPROVED claims, used when descriptionClaims holds the doc description back */
    descriptionFallback: z.string().optional(),
    noindex: z.boolean().default(false),
    /** "new" = the words are not in the CEO docs (search-plan pages, contract 17:22): verbatim-check reports NEW COPY; preview marks the page for owner review. */
    copy: z.enum(["new"]).optional(),
    /** "document" (legal pages, tidy stage 2): consecutive prose sections render as one reading column beside a contents list */
    layout: z.enum(["document", "form"]).optional(),
    sections: z.array(section).min(1),
  })
  .superRefine((p, ctx) => {
    const h1s = p.sections.filter((s) => s.h1).length;
    if (h1s !== 1) ctx.addIssue({ code: "custom", message: `page "${p.id}" must have exactly one section with "h1": true (has ${h1s})` });
    const ids = p.sections.map((s) => s.id);
    const dup = ids.find((id, i) => ids.indexOf(id) !== i);
    if (dup) ctx.addIssue({ code: "custom", message: `page "${p.id}" repeats section id "${dup}"` });
  });

export type Page = z.infer<typeof page>;
export type Section = z.infer<typeof section>;
export type Item = z.infer<typeof item>;
export type Link = z.infer<typeof link>;

export const KNOWN_SECTION_KEYS = new Set(["kind", "id", "h1", "h1Text", "eyebrow", "heading", "stepsHeading", "lede", "body", "items", "columns", "rows", "cta", "secondaryCta", "microcopy", "claims", "src", "gap", "tone", "variant", "copy", "label", "align", "includes"]);
export const KNOWN_ITEM_KEYS = new Set(["title", "body", "href", "claim", "label", "tags", "list", "meta", "span", "tone", "status", "visual", "groups"]);
export const KNOWN_PAGE_KEYS = new Set(["id", "path", "title", "description", "descriptionClaims", "descriptionFallback", "noindex", "copy", "layout", "sections"]);
