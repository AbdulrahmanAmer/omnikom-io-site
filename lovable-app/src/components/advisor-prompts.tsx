import { useEffect, useRef } from "react";

import { ADVISOR_PROMPTS } from "@/lib/advisor-prompts";

/** A click sends the prompt's text into the existing Advisor as if the visitor had typed it and pressed Enter; the
    Advisor's own code answers. If the Advisor's code has not loaded yet, the card waits for its input to appear. */

const WAIT_STEP_MS = 100;
const WAIT_MAX_MS = 15000;

function advisorInput(): HTMLTextAreaElement | null {
  return document.querySelector<HTMLTextAreaElement>(".assistant-wrap textarea");
}

function typeAndSend(box: HTMLTextAreaElement, text: string) {
  const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  set?.call(box, text);
  box.dispatchEvent(new Event("input", { bubbles: true }));
  // The Advisor's send button is enabled only after its draft state has rendered, and its Enter key checks that button:
  // inside this click the render has not happened yet, so Enter goes one turn later.
  setTimeout(
    () =>
      box.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
      ),
    0,
  );
}

export function AdvisorPrompts() {
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => {
    const early = (window as { __omkPrompt?: { text: string; done: boolean } }).__omkPrompt;
    if (!early || early.done) return;
    early.done = true;
    if (early.text) send(early.text);
    // Once, when the cards mount.
  }, []);

  function send(text: string) {
    clearInterval(timer.current);
    const now = advisorInput();
    if (now) return typeAndSend(now, text);
    let waited = 0;
    timer.current = setInterval(() => {
      waited += WAIT_STEP_MS;
      const box = advisorInput();
      if (box) {
        clearInterval(timer.current);
        typeAndSend(box, text);
      } else if (waited >= WAIT_MAX_MS) clearInterval(timer.current);
    }, WAIT_STEP_MS);
  }

  return (
    <div className="advisor-prompts">
      {ADVISOR_PROMPTS.map((text) => (
        <button type="button" key={text} data-prompt={text} onClick={() => send(text)}>
          {"\u201C" + text + "\u201D"}
        </button>
      ))}
    </div>
  );
}
