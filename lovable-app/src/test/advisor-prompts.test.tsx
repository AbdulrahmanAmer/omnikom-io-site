import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AdvisorPrompts } from "@/components/advisor-prompts";
import { ADVISOR_PROMPTS, promptEarlyScript } from "@/lib/advisor-prompts";

// The four md prompts (md 126-129) send their text into the existing Advisor as a visitor would: text in the box, Enter.
function mountAdvisorStub() {
  const wrap = document.createElement("div");
  wrap.className = "assistant-wrap";
  const form = document.createElement("form");
  const ta = document.createElement("textarea");
  form.append(ta);
  wrap.append(form);
  document.body.append(wrap);
  const seen: { value: string; key: string }[] = [];
  ta.addEventListener("keydown", (e) => seen.push({ value: ta.value, key: e.key }));
  return { ta, seen };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("advisor prompt cards", () => {
  it("lists the four md prompts with their curly quotes", () => {
    expect(ADVISOR_PROMPTS).toEqual([
      "I need 5 callers for my real estate team.",
      "We have leads, but our follow-up is inconsistent.",
      "I need marketing and transaction support.",
      "Help me choose between a caller and a complete team.",
    ]);
  });

  it("a click on each card puts that card's text into the Advisor input and presses Enter", () => {
    vi.useFakeTimers();
    const { ta, seen } = mountAdvisorStub();
    render(<AdvisorPrompts />);
    for (const text of ADVISOR_PROMPTS) {
      seen.length = 0;
      fireEvent.click(screen.getByRole("button", { name: "\u201C" + text + "\u201D" }));
      act(() => {
        vi.advanceTimersByTime(10);
      });
      expect(ta.value).toBe(text);
      expect(seen).toEqual([{ value: text, key: "Enter" }]);
    }
  });

  it("waits for the Advisor input when the card has not woken yet, then sends", () => {
    vi.useFakeTimers();
    render(<AdvisorPrompts />);
    fireEvent.click(screen.getAllByRole("button")[1]!);
    const { ta, seen } = mountAdvisorStub();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(ta.value).toBe(ADVISOR_PROMPTS[1]);
    expect(seen).toHaveLength(1);
  });

  // The woken Advisor is a controlled textarea whose send button is disabled while the draft is empty, and Enter is
  // ignored while that button is disabled (the ai-elements PromptInput does this). A card click must still send once.
  function WokenAdvisor({ onSend }: { onSend: (text: string) => void }) {
    const [draft, setDraft] = useState("");
    return (
      <div className="assistant-wrap">
        <form onSubmit={(e) => e.preventDefault()}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              const submit = e.currentTarget.form?.querySelector("button");
              if (submit?.disabled) return;
              e.preventDefault();
              onSend(draft);
              setDraft("");
            }}
          />
          <button type="submit" disabled={!draft.trim()} />
        </form>
      </div>
    );
  }

  it("one click sends when the Advisor is already awake and gates Enter on its send button", () => {
    vi.useFakeTimers();
    const sent: string[] = [];
    render(
      <>
        <WokenAdvisor onSend={(t) => sent.push(t)} />
        <AdvisorPrompts />
      </>,
    );
    fireEvent.click(screen.getAllByRole("button", { name: /\u201C/ })[0]!);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(sent).toEqual([ADVISOR_PROMPTS[0]]);
  });

  it("a click made before the page's code ran is kept by the head script and sent when the cards mount", () => {
    vi.useFakeTimers();
    delete (window as { __omkPrompt?: unknown }).__omkPrompt;
    document.body.innerHTML =
      '<div class="advisor-prompts"><button type="button" data-prompt="' +
      ADVISOR_PROMPTS[2] +
      '">x</button></div>';
    new Function(promptEarlyScript)();
    document.querySelector<HTMLButtonElement>(".advisor-prompts button")!.click();
    document.body.innerHTML = "";
    const sent: string[] = [];
    render(
      <>
        <WokenAdvisor onSend={(t) => sent.push(t)} />
        <AdvisorPrompts />
      </>,
    );
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(sent).toEqual([ADVISOR_PROMPTS[2]]);
  });

  it("the home page head carries the card script, so a click before hydration is kept", async () => {
    const { Route } = await import("@/routes/index");
    const head = (Route.options.head as () => { scripts?: { children?: string }[] })();
    expect(head.scripts?.map((s) => s.children)).toContain(promptEarlyScript);
  });
});
