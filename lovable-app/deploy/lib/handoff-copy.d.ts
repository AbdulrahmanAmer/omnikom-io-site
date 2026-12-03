export interface HandoffPage {
  path: string;
  seoTitle: string;
  metaDescription: string;
  blocks: string[];
}
export const PHASE_PATHS: string[];
export interface Cut {
  mdLine: number;
  text: string;
  replaceWith: string;
  reason: string;
}
export const CUTS: Cut[];
export interface Deferred {
  mdLine: number;
  startsWith: string;
  reason: string;
}
export const DEFERRED: Deferred[];
export function extractPages(
  md: string,
  paths?: string[],
  cuts?: Cut[],
  deferred?: Deferred[],
): HandoffPage[];
export function stripEmphasis(text: string): string;
export function renderJson(pages: HandoffPage[]): string;
export function firstDifference(a: HandoffPage[], b: HandoffPage[]): string | null;
