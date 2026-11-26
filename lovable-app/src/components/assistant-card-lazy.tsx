import { Suspense, lazy } from "react";

/** The Advisor's code (its pre-written replies included) is its own chunk, kept off the home page's first load (head
    F9). The page's HTML already shows the card; its code loads when the browser is idle after the page has loaded,
    or at once when the visitor reaches for the card. */

/** What the visitor does in the card before its code arrives (head A19). This runs from the page's <head>, so from the
    first paint it keeps the typed text, an Enter and a suggested-question click; the card acts on them when it wakes. */
export const earlyInputScript =
  '(function(){if(window.__omkEarly)return;var e=window.__omkEarly={text:"",send:false,chip:"",done:false};function box(t){return t&&t.tagName==="TEXTAREA"&&t.closest(".assistant-wrap")}document.addEventListener("input",function(v){if(!e.done&&box(v.target))e.text=v.target.value},true);document.addEventListener("keydown",function(v){if(!e.done&&v.key==="Enter"&&!v.shiftKey&&!v.isComposing&&box(v.target)){v.preventDefault();e.text=v.target.value;e.send=true}},true);document.addEventListener("click",function(v){var b=!e.done&&v.target&&v.target.closest&&v.target.closest(".assistant-wrap .hero-question-options button");if(b)e.chip=b.textContent.trim()},true)})();';

export type EarlyInput = { text: string; send: boolean; chip: string; done: boolean };

function early(): EarlyInput | undefined {
  return typeof window === "undefined"
    ? undefined
    : (window as { __omkEarly?: EarlyInput }).__omkEarly;
}

/** Hands the early input to the card once and stops the catching, so the card's own handlers take over. */
export function takeEarly(): EarlyInput | undefined {
  const input = early();
  if (!input || input.done) return undefined;
  input.done = true;
  return input;
}

let wanted: Promise<void> | undefined;
function whenWanted(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  wanted ??= new Promise<void>((resolve) => {
    const go = () => resolve();
    for (const type of ["pointerdown", "focusin", "keydown"])
      document.addEventListener(
        type,
        (event) => {
          if ((event.target as Element | null)?.closest?.(".assistant-wrap")) go();
        },
        { capture: true },
      );
    const idle = () =>
      window.requestIdleCallback
        ? window.requestIdleCallback(go, { timeout: 2000 })
        : setTimeout(go, 1);
    const waiting = early();
    if (waiting && (waiting.text || waiting.send || waiting.chip)) go();
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });
  return wanted;
}

const Card = lazy(() =>
  whenWanted()
    .then(() => import("@/components/assistant-card"))
    .then((mod) => ({ default: mod.AssistantCard })),
);

export function LazyAssistantCard({ variant }: { variant?: "panel" | "hero" }) {
  return (
    <Suspense fallback={null}>
      <Card variant={variant} takeEarly={takeEarly} />
    </Suspense>
  );
}
