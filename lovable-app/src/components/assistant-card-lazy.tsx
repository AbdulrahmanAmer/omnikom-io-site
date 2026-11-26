import { Suspense, lazy } from "react";

/** The Advisor's code (its pre-written replies included) is its own chunk, kept off the home page's first load (head
    F9). The page's HTML already shows the card; its code loads when the browser is idle after the page has loaded,
    or at once when the visitor reaches for the card. */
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
      <Card variant={variant} />
    </Suspense>
  );
}
