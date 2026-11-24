/**
 * All pages, from the content collection (site/src/content/pages/*.json, written by the content agent). Until home.json
 * lands, the home page renders from src/fixtures/home.json and the build says so loudly.
 */
import { getCollection } from "astro:content";
import { page as pageSchema, KNOWN_PAGE_KEYS, KNOWN_SECTION_KEYS, KNOWN_ITEM_KEYS, type Page } from "./schema";
import fixtureHome from "../fixtures/home.json";

export interface LoadedPage {
  page: Page;
  fixture: boolean;
}

let cache: Promise<LoadedPage[]> | undefined;

function unknownKeys(p: Page): string[] {
  const out: string[] = [];
  const check = (obj: Record<string, unknown>, known: ReadonlySet<string>, where: string) => {
    for (const k of Object.keys(obj)) if (!k.startsWith("_") && !known.has(k)) out.push(`${where}.${k}`);
  };
  check(p as Record<string, unknown>, KNOWN_PAGE_KEYS, p.id);
  for (const s of p.sections) {
    check(s as Record<string, unknown>, KNOWN_SECTION_KEYS, `${p.id}#${s.id}`);
    (s.items ?? []).forEach((it, i) => check(it as Record<string, unknown>, KNOWN_ITEM_KEYS, `${p.id}#${s.id}.items[${i}]`));
  }
  return out;
}

async function load(): Promise<LoadedPage[]> {
  const entries = await getCollection("pages");
  const pages: LoadedPage[] = entries.map((e) => ({ page: e.data as Page, fixture: false }));
  if (!pages.some((p) => p.page.path === "/")) {
    console.warn("[pages] WARNING: no content page with path \"/\" yet; the home page renders from src/fixtures/home.json.");
    pages.push({ page: pageSchema.parse(fixtureHome) as Page, fixture: true });
  }
  const seen = new Map<string, string>();
  for (const { page } of pages) {
    const prev = seen.get(page.path);
    if (prev) throw new Error(`[pages] two pages claim the path ${page.path}: ${prev} and ${page.id}`);
    seen.set(page.path, page.id);
    if (!page.title.trim()) console.warn(`[pages] ${page.path} has no title yet: the H1 text stands in for <title>.`);
    if (!page.description.trim()) console.warn(`[pages] ${page.path} has no meta description (the docs give none?): the tag is omitted.`);
    const unknown = unknownKeys(page);
    if (unknown.length) console.warn(`[pages] unknown keys (not rendered): ${unknown.join(", ")}`);
  }
  return pages.sort((a, b) => a.page.path.localeCompare(b.page.path));
}

export function loadPages(): Promise<LoadedPage[]> {
  cache ??= load();
  return cache;
}
