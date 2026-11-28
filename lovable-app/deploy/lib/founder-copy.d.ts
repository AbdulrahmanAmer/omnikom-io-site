export function htmlText(html: string): string;
export function copyUnits(md: string): string[];
export function copyMeta(md: string): { title: string; description: string; bio: string };
export function hiddenSentences(md: string): string[];
export function sentences(unit: string): string[];
export const OLD_SECTIONS: string[];
export const VENTURES: string[];
export function checkCopy(
  md: string,
  text: string,
): {
  units: number;
  sentences: number;
  missing: { unit: string; sentences: string[] }[];
  forbidden: Record<string, number>;
  oldSections: Record<string, number>;
  leaked: string[];
};
export function externalLinks(html: string): string[];
export function ventureLinks(html: string): string[];
