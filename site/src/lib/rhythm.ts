/** Page rhythm (version A): which look each section gets, decided once per page in [...slug].astro and passed down as "ctx". */
import type { Crumb } from "./seo";
export type Look = "plain" | "paper" | "dark" | "none";
export interface Ctx {
  /** background band: plain white, paper, dark pine, or none (the section sits inside a group that paints the band) */
  look?: Look;
  /** dark hero: text column left ("start") or centred ("center") */
  hero?: "center" | "start";
  /** breadcrumbs drawn inside a dark hero */
  crumbs?: Crumb[];
  /** a heading-less card row that continues a dark hero */
  attached?: boolean;
  /** an audience page: its "what the caller does" cards become vertical role tabs */
  audience?: boolean;
}
