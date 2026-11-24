import register from "../../../doc/claims-register.md?raw";
import { SHOW_PROPOSED } from "./env";

/**
 * Claim gate. Reads doc/claims-register.md at build time (bundled as text, so the build always uses the register on
 * disk), finds every table whose header row has columns named "ID" and "Status", and decides per claim id.
 *
 * Production: a claim renders only when its status is APPROVED or REWORDED. Anything else (PROPOSED, NEEDS-PROOF,
 * DROPPED, NEVER, MISSING, an unknown status, or an id the register does not list) is absent from the HTML.
 * Preview (PUBLIC_SHOW_PROPOSED=1): everything renders; non-approved claims carry a dashed "Proposed claim" marker.
 */
export type ClaimStatus = "PROPOSED" | "NEEDS-PROOF" | "APPROVED" | "REWORDED" | "DROPPED" | "NEVER" | "MISSING" | "UNKNOWN";
export interface ClaimRow {
  id: string;
  status: ClaimStatus;
  statusText: string;
  /** The approved wording, from a cell reading REWORDED: "..." (contract: the Notes column). */
  reworded?: string;
}
const STATUSES: ClaimStatus[] = ["NEEDS-PROOF", "PROPOSED", "APPROVED", "REWORDED", "DROPPED", "NEVER", "MISSING"];

const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

export function parseRegister(md: string): Map<string, ClaimRow> {
  const rows = new Map<string, ClaimRow>();
  const lines = md.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith("|")) continue;
    const head = cells(lines[i]).map((c) => c.replace(/[*_`]/g, "").trim().toLowerCase());
    const idCol = head.indexOf("id");
    const statusCol = head.indexOf("status");
    const sep = lines[i + 1] ?? "";
    if (idCol < 0 || statusCol < 0 || !/^\s*\|?\s*:?-{3,}/.test(sep)) continue;
    for (i += 2; i < lines.length && lines[i].trim().startsWith("|"); i++) {
      const c = cells(lines[i]);
      const id = (c[idCol] ?? "").replace(/[*_`]/g, "").trim();
      if (!id) continue;
      const statusText = (c[statusCol] ?? "").replace(/[*_`]/g, "").trim();
      const first = statusText.toUpperCase();
      const status = STATUSES.find((s) => first === s || first.startsWith(s + " ") || first.startsWith(s + "(")) ?? "UNKNOWN";
      const rw = c.map((cell) => cell.match(/REWORDED:\s*["“](.+?)["”]/)).find(Boolean);
      if (rows.has(id)) throw new Error(`claims register lists ${id} twice`);
      rows.set(id, { id, status, statusText, reworded: rw?.[1] });
    }
    i--;
  }
  if (!rows.size) throw new Error("claims register: no table with ID and Status columns found");
  return rows;
}

export const REGISTER = parseRegister(register);
const SHOWN: ClaimStatus[] = ["APPROVED", "REWORDED"];

export interface Gate {
  /** Render at all? */
  show: boolean;
  /** Render with the dashed preview marker? (only ever true in preview builds) */
  marked: boolean;
  /** "C-05 PROPOSED" etc. for the marker. */
  label: string;
  ids: string[];
}

/**
 * Decide for a set of claim ids (an item's one claim, or a section's list). Empty list = always shown.
 * texts: the visible strings the claim covers. A REWORDED claim counts as approved only when its approved wording
 * appears in them; otherwise the page would ship the original wording, so it is treated as not approved (dropped in
 * production, marked in preview) and the build log says why.
 */
export function gate(ids: ReadonlyArray<string | undefined> | undefined, texts: ReadonlyArray<string | undefined> = []): Gate {
  const list = (ids ?? []).filter((x): x is string => !!x);
  const rows = list.map((id) => REGISTER.get(id) ?? ({ id, status: "UNKNOWN", statusText: "not in the register" } as ClaimRow));
  const haystack = texts.filter(Boolean).join("\n");
  const blocked = rows
    .map((r) => {
      if (r.status !== "REWORDED") return r;
      if (r.reworded && haystack.includes(r.reworded)) return r;
      console.warn(`[claims] ${r.id} is REWORDED but ${r.reworded ? `its wording "${r.reworded}" is not in the page text` : "the register gives no REWORDED: \"...\" wording"}: treated as not approved.`);
      return { ...r, status: "UNKNOWN" as const, statusText: "REWORDED wording not applied" };
    })
    .filter((r) => !SHOWN.includes(r.status));
  const approved = blocked.length === 0;
  return {
    show: approved || SHOW_PROPOSED,
    marked: !approved && SHOW_PROPOSED,
    label: blocked.map((r) => `${r.id} ${r.status === "UNKNOWN" ? r.statusText : r.status}`).join(" · "),
    ids: list,
  };
}

/** Every visible string of a section, for gate()'s REWORDED check. */
export function sectionTexts(s: { eyebrow?: string; heading?: string; h1Text?: string; lede?: string; body?: string[]; microcopy?: string; items?: { title?: string; body?: string }[]; rows?: string[][]; columns?: string[] }): string[] {
  return [s.eyebrow, s.heading, s.h1Text, s.lede, s.microcopy, ...(s.body ?? []), ...(s.columns ?? []), ...(s.rows ?? []).flat(), ...(s.items ?? []).flatMap((i) => [i.title, i.body])].filter((x): x is string => !!x);
}
