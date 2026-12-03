// Checks on the raw built HTML (no JS run): one h1, a title, one canonical for every sitemap URL, and the handoff pages' head.
// Used by deploy/check-sitemap-html.mjs and deploy/check.mjs. A read(path, file) returns the page html or null.
export const ORIGIN = "https://omnikom.io";
const NOT_FOUND = "/__omnikom-not-found__";

export function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export function readHead(html) {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const desc = /<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/i.exec(html);
  const canonicals = [...html.matchAll(/<link\b[^>]*\brel="canonical"[^>]*>/gi)].map((m) => {
    const href = /\bhref="([^"]*)"/i.exec(m[0]);
    return href ? decodeEntities(href[1]) : "";
  });
  return {
    title: title ? decodeEntities(title[1]).trim() : "",
    description: desc ? decodeEntities(desc[1]) : "",
    canonicals,
    h1Count: (html.match(/<h1[\s>]/gi) || []).length,
  };
}

// The pages map of deploy/prerender.mjs, read from its text (importing it would run its fetches).
export function pagesMapOf(prerenderText) {
  const block = /const pages = \{([\s\S]*?)\n\};/.exec(prerenderText);
  if (!block) throw new Error("no 'const pages = {...}' in the prerender text");
  const map = {};
  for (const m of block[1].matchAll(/"([^"]+)":\s*"([^"]+)"/g)) map[m[1]] = m[2];
  const dyn = /pages\["([^"]+)" \+ v\] = "([^"]+)" \+ v \+ "([^"]+)"/.exec(prerenderText);
  const list = /const interests = \[([\s\S]*?)\];/.exec(prerenderText);
  if (dyn && list)
    for (const v of [...list[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]))
      map[dyn[1] + v] = dyn[2] + v + dyn[3];
  return map;
}

// The file Cloudflare Pages answers a path from: /a/b is served from a/b.html (or a/b/index.html), never from a-b.html.
export function servedFile(path) {
  return path === "/" ? "index.html" : path.slice(1) + ".html";
}

export function sitemapPaths(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => {
    const u = m[1];
    return u.startsWith(ORIGIN) ? u.slice(ORIGIN.length) || "/" : u;
  });
}

export async function checkSitemapHtml({ sitemapXml, prerenderText, fixture, read }) {
  const faults = [];
  const map = pagesMapOf(prerenderText);
  const paths = sitemapPaths(sitemapXml);
  const titles = new Map(fixture.pages.map((p) => [p.path, p.seoTitle]));
  for (const p of paths) {
    if (!(p in map)) {
      faults.push(p + " is in sitemap.xml but not in the prerender pages map");
      continue;
    }
    if (map[p] !== servedFile(p)) {
      faults.push(
        p + ": Cloudflare Pages serves it from " + servedFile(p) + ", the map writes " + map[p],
      );
      continue;
    }
    const html = await read(p, map[p]);
    if (!html) {
      faults.push(p + ": no html (" + map[p] + ")");
      continue;
    }
    const h = readHead(html);
    if (h.h1Count !== 1) faults.push(p + " has " + h.h1Count + " h1, want 1");
    if (!h.title) faults.push(p + " has no title");
    if (h.canonicals.length !== 1)
      faults.push(p + " has " + h.canonicals.length + " canonical links, want 1");
    else if (h.canonicals[0] !== ORIGIN + p)
      faults.push(p + " canonical is " + h.canonicals[0] + ", want " + ORIGIN + p);
    if (titles.has(p) && h.title !== titles.get(p))
      faults.push(
        p + ' title "' + h.title + '" is not the handoff seoTitle "' + titles.get(p) + '"',
      );
  }
  for (const p of Object.keys(map))
    if (p !== NOT_FOUND && !p.includes("?") && !paths.includes(p))
      faults.push(p + " is in the prerender pages map (answers 200) but not in sitemap.xml");
  return faults;
}

export async function checkFixturePages({ fixture, pagesMap, read }) {
  const faults = [];
  for (const pg of fixture.pages) {
    const file = pagesMap[pg.path];
    const html = file ? await read(pg.path, file) : null;
    if (!html) {
      faults.push(pg.path + ": no built html");
      continue;
    }
    const h = readHead(html);
    if (h.title !== pg.seoTitle)
      faults.push(pg.path + ' title "' + h.title + '", want "' + pg.seoTitle + '"');
    if (h.description !== pg.metaDescription)
      faults.push(
        pg.path + ' meta description "' + h.description + '", want "' + pg.metaDescription + '"',
      );
    if (h.canonicals.length !== 1 || h.canonicals[0] !== ORIGIN + pg.path)
      faults.push(
        pg.path + " canonical " + JSON.stringify(h.canonicals) + ", want " + ORIGIN + pg.path,
      );
  }
  return faults;
}
