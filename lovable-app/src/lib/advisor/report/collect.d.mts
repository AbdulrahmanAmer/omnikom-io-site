export type Mark = "qualified" | "planShown" | "handoffOpened" | "didntAnswer";
export interface Collector {
  session: string;
  observe(reply: { band: string; intents?: string[] }, line: string): void;
  mark(event: Mark): void;
  buildReport(name?: string): unknown;
  send(name?: string): boolean;
}
export function createCollector(o: {
  pack: { meta: { pack: string; version?: string; report?: boolean } };
  nav?: Navigator;
  session?: string;
}): Collector;
