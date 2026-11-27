export function htmlText(html: string): string;
export function copyUnits(md: string): string[];
export function copyMeta(md: string): { title: string; description: string; bio: string };
export function sentences(unit: string): string[];
export const ALLOWED_EXTERNAL: string[];
export function checkCopy(
  md: string,
  text: string,
): {
  units: number;
  sentences: number;
  missing: { unit: string; sentences: string[] }[];
  forbidden: Record<string, number>;
};
export function externalLinks(html: string): string[];
