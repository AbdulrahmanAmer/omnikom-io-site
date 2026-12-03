export const ORIGIN: string;
export type Read = (path: string, file: string) => Promise<string | null>;
interface Fixture {
  pages: { path: string; seoTitle: string; metaDescription: string; blocks: string[] }[];
}
export function decodeEntities(s: string): string;
export function readHead(html: string): {
  title: string;
  description: string;
  canonicals: string[];
  h1Count: number;
};
export function pagesMapOf(prerenderText: string): Record<string, string>;
export function servedFile(path: string): string;
export function sitemapPaths(xml: string): string[];
export function checkSitemapHtml(o: {
  sitemapXml: string;
  prerenderText: string;
  fixture: Fixture;
  read: Read;
}): Promise<string[]>;
export function checkFixturePages(o: {
  fixture: Fixture;
  pagesMap: Record<string, string>;
  read: Read;
}): Promise<string[]>;
