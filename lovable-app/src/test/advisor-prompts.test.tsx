import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AdvisorPrompts } from "@/components/advisor-prompts";
import { ADVISOR_PROMPTS } from "@/lib/advisor-prompts";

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
    const { ta, seen } = mountAdvisorStub();
    render(<AdvisorPrompts />);
    for (const text of ADVISOR_PROMPTS) {
      seen.length = 0;
      fireEvent.click(screen.getByRole("button", { name: "\u201C" + text + "\u201D" }));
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
});
