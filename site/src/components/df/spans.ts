/** Bento span helpers (6-column grid). Explicit spans are kept only while they fill every row; otherwise spans come from the count. */
export interface SpanInput { span?: number; wide?: boolean }

function run(n: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [6];
  if (n === 2) return [3, 3];
  const out: number[] = [];
  let left = n;
  if (n % 3 === 2) { out.push(4, 2); left -= 2; }
  else if (n % 3 === 1) { out.push(3, 3, 3, 3); left -= 4; }
  while (left > 0) { out.push(2); left -= 1; }
  return out;
}

export function hasVisual(i: { groups?: unknown[]; list?: unknown[]; tags?: unknown[] }): boolean {
  return !!(i.groups?.length || i.list?.length || i.tags?.length);
}

export function explicitFills(spans: Array<number | undefined>): boolean {
  let acc = 0;
  for (const s of spans) {
    if (!s || s < 1 || s > 6) return false;
    if (acc + s > 6) return false;
    acc = (acc + s) % 6;
  }
  return acc === 0;
}

export function autoSpans(items: SpanInput[]): number[] {
  if (items.length && explicitFills(items.map((i) => i.span))) return items.map((i) => i.span as number);
  const out: number[] = [];
  let runLen = 0;
  const flush = () => { out.push(...run(runLen)); runLen = 0; };
  for (const it of items) {
    if (it.wide) { flush(); out.push(6); } else runLen++;
  }
  flush();
  return out;
}
