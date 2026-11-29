import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, RotateCcw, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { UIMessage } from "ai";
import { Button } from "@/components/ui/button";
import type { EarlyInput } from "@/components/assistant-card-lazy";
import { BookButton } from "@/components/book-button";
import { servicesForInterest } from "@/lib/booking-wizard";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  AdvisorMessage as Message,
  AdvisorMessageContent as MessageContent,
  AdvisorReply,
} from "@/components/advisor-reply";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { interestOf, saveHandoff, type AdvisorHandoff } from "@/lib/advisor-script";
import type { AdvisorEntry, AdvisorState, FlowProgress } from "@/lib/advisor/entry";
import { advisorReport } from "@/lib/advisor/report";
import logo from "@/assets/omnikom-logo-light.png.asset.json";

const opening: UIMessage = {
  id: "opening",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hi! I’m Omnikom Advisor. What would you like to know about our pricing or services?",
    },
  ],
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
/** The Advisor report counts "qualified" once per tab: the first time the visitor's service becomes known. */
let qualifiedMarked = false;
/** A short, length-based pause so the reply reads like someone typing it. */
const typingDelay = (text: string) => Math.min(900, 350 + text.length * 4);

/** The three first buttons, shown before the engine has loaded; advisor-card-engine.test.ts holds them equal to the pack's faqChoices. */
const faqChoices = [
  "What does cold calling cost?",
  "What is included?",
  "What services do you offer?",
];

let enginePromise: Promise<AdvisorEntry> | undefined;
/** The engine and the pack are their own chunk (the pinned copies of code/main): they load on the first Advisor open or question. */
function loadEngine() {
  enginePromise ??= import("@/lib/advisor/entry").then((mod) => mod.advisor);
  return enginePromise;
}

export function AssistantCard({
  variant = "panel",
  takeEarly,
}: {
  variant?: "panel" | "hero";
  /** The home hero's input from before this code arrived (head A19), handed over once. */
  takeEarly?: () => EarlyInput | undefined;
}) {
  const isHero = variant === "hero";
  /** False only while the page's HTML shows the card without its code: the card says it is getting ready (head A19). */
  const [ready, setReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [draft, setDraft] = useState("");
  const [failed, setFailed] = useState(false);
  const [messages, setMessages] = useState<UIMessage[]>([opening]);
  const [quickReplies, setQuickReplies] = useState(faqChoices);
  const [progress, setProgress] = useState<FlowProgress>({ flow: "idle", step: 0 });
  const [enquiryMode, setEnquiryMode] = useState(false);
  const [handoff, setHandoff] = useState<AdvisorHandoff | undefined>();
  /** The service the visitor named so far; every Get Started link follows it, production-team only when none is known (head CP4). */
  const [knownInterest, setKnownInterest] = useState<string | undefined>();
  const [typing, setTyping] = useState(false);
  /** True when the chips on screen came from the scripted planning, so a click on one goes back to the script. */
  const [chipsFromScript, setChipsFromScript] = useState(false);
  /** Each engine answer has a number; Stop moves the number on, so the answer still being typed is dropped. */
  const turnRef = useRef(0);
  const chipsBeforeRef = useRef<string[]>(faqChoices);
  const engineState = useRef<AdvisorState | undefined>(undefined);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = typing;
  const panelOpen = isHero || isDesktop || isExpanded;
  const hasConversation = messages.length > 1;

  useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (panelOpen) void loadEngine();
  }, [panelOpen]);
  useEffect(() => {
    if (!knownInterest || qualifiedMarked) return;
    qualifiedMarked = true;
    advisorReport().mark("qualified");
  }, [knownInterest]);
  useEffect(() => {
    if (!panelOpen || busy) return;
    // The card's code can arrive after the visitor has started elsewhere (head F9): never take their focus.
    const active = document.activeElement;
    const wrap = inputRef.current?.closest(".assistant-wrap");
    if (active && active !== document.body && !wrap?.contains(active)) return;
    inputRef.current?.focus({ preventScroll: true });
  }, [panelOpen, busy]);
  useLayoutEffect(() => {
    setReady(true);
    const early = takeEarly?.();
    if (!early) return;
    // Put back what the visitor typed, then do what they asked for while the card was getting ready.
    if (!early.send) setDraft(early.text);
    const chip = [
      ...(inputRef.current
        ?.closest(".assistant-wrap")
        ?.querySelectorAll<HTMLButtonElement>(".hero-question-options button") ?? []),
    ].find((button) => button.textContent?.trim() === early.chip);
    queueMicrotask(() => {
      if (early.send && early.text.trim()) void submit(early.text);
      else chip?.click();
    });
    // Once, when the card wakes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function appendScript(advisor: AdvisorEntry, text: string) {
    const { engine, initialState } = advisor;
    const reply = advisor.flow.scripted(text, { ...progress, knownInterest });
    const flow = reply.progress.flow;
    const flowInterest =
      flow === "cold-calling" || flow === "production-team" ? interestOf(flow) : undefined;
    if (flowInterest) setKnownInterest(flowInterest);
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] },
      { id: crypto.randomUUID(), role: "assistant", parts: [{ type: "text", text: reply.text }] },
    ]);
    setEnquiryMode(true);
    const seen = engine.observe(engineState.current ?? initialState(), text);
    engineState.current = flowInterest ? { ...seen, interest: flowInterest } : seen;
    setProgress(reply.progress);
    setQuickReplies(reply.quickReplies);
    setChipsFromScript(true);
    if (reply.showContactLink) advisorReport().mark("planShown");
    setHandoff(
      reply.showContactLink
        ? (reply.handoff ?? { interest: flowInterest ?? knownInterest ?? "production-team" })
        : undefined,
    );
  }

  async function answerWithEngine(advisor: AdvisorEntry, text: string) {
    const turn = ++turnRef.current;
    chipsBeforeRef.current = quickReplies;
    setTyping(true);
    setQuickReplies([]);
    setHandoff(undefined);
    try {
      const { engine, initialState } = advisor;
      const { state, reply } = engine.respond(engineState.current ?? initialState(), text);
      if (turn !== turnRef.current) return;
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] },
      ]);
      await wait(typingDelay(reply.text));
      // Stop was pressed while the answer was being typed: show no answer
      if (turn !== turnRef.current) return;
      engineState.current = state;
      advisorReport().observe(reply, text);
      setKnownInterest((known) => state.interest ?? known);
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", parts: [{ type: "text", text: reply.text }] },
      ]);
      setQuickReplies(reply.choices);
      setChipsFromScript(false);
      // an engine answer ends any team planning, so later lines are not stored as planning answers (head H6.2)
      setProgress({ flow: "idle", step: 0 });
      if (reply.showContactLink) advisorReport().mark("planShown");
      setHandoff(
        reply.showContactLink
          ? (reply.handoff ?? { interest: state.interest ?? knownInterest ?? "production-team" })
          : undefined,
      );
    } catch {
      if (turn !== turnRef.current) return;
      setFailed(true);
      setDraft(text);
    } finally {
      if (turn === turnRef.current) setTyping(false);
    }
  }

  function stopAnswer() {
    turnRef.current += 1;
    setTyping(false);
    setQuickReplies(chipsBeforeRef.current);
  }

  async function submit(value: string) {
    const text = value.trim();
    if (!text || busy) return;
    setFailed(false);
    setDraft("");
    const advisor = await loadEngine();
    if (advisor.flow.route(text, progress, quickReplies, chipsFromScript)) {
      appendScript(advisor, text);
    } else {
      await answerWithEngine(advisor, text);
    }
    inputRef.current?.focus({ preventScroll: true });
  }

  function beginEnquiry() {
    if (busy) return;
    setEnquiryMode(true);
    setProgress({ flow: "idle", step: 0 });
    setHandoff(undefined);
    setChipsFromScript(true);
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [{ type: "text", text: "Let's plan your team. What would you like help with?" }],
      },
    ]);
    void loadEngine().then((advisor) => setQuickReplies([...advisor.flow.enquiry]));
    inputRef.current?.focus({ preventScroll: true });
  }

  function startOver() {
    turnRef.current += 1;
    setTyping(false);
    engineState.current = undefined;
    setMessages([opening]);
    setFailed(false);
    setQuickReplies(faqChoices);
    setChipsFromScript(false);
    setProgress({ flow: "idle", step: 0 });
    setEnquiryMode(false);
    setHandoff(undefined);
    setKnownInterest(undefined);
    setDraft("");
    inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <section
      className={`assistant-wrap${isHero ? " assistant-hero" : ""}`}
      aria-label="Omnikom Advisor"
    >
      {!isHero && !isDesktop && (
        <Button
          type="button"
          variant="outline"
          className="assistant-launcher"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((open) => !open)}
        >
          <MessageCircle aria-hidden="true" />
          {isExpanded ? "Close Omnikom Advisor" : "Ask Omnikom Advisor"}
          {isExpanded ? <X aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
        </Button>
      )}
      {panelOpen && (
        <div className="assistant-card">
          {(!isHero || hasConversation) && (
            <div className="assistant-card-header">
              <div className="assistant-heading-copy">
                <img src={logo.url} alt="Omnikom" className="assistant-brand" />
                <h2>Ask Omnikom</h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="assistant-reset"
                onClick={startOver}
                disabled={busy}
                aria-label="New conversation"
                title="New conversation"
              >
                <RotateCcw aria-hidden="true" />
              </Button>
            </div>
          )}
          {!isHero && (
            <div className="assistant-note">
              Answers come from our published pricing and services.
            </div>
          )}
          {(!isHero || hasConversation) && (
            <Conversation className="assistant-conversation">
              <ConversationContent className="assistant-conversation-content">
                {messages
                  .filter((message) => !isHero || message.id !== "opening")
                  .map((message) => (
                    <Message
                      key={message.id}
                      from={message.role}
                      aria-label={message.role === "assistant" ? "Omnikom Advisor" : "You"}
                    >
                      <MessageContent
                        className={
                          message.role === "user" ? "assistant-chat-user" : "bg-transparent"
                        }
                      >
                        {message.parts.map((part, index) =>
                          part.type === "text" ? (
                            <AdvisorReply key={index} text={part.text} />
                          ) : null,
                        )}
                      </MessageContent>
                    </Message>
                  ))}
                {typing && <Shimmer>One moment…</Shimmer>}
                {handoff && (
                  <div className="assistant-handoff">
                    <Button asChild variant="outline" size="sm">
                      <Link
                        to="/get-started"
                        search={{ interest: handoff.interest }}
                        onClick={() => {
                          saveHandoff(handoff);
                          advisorReport().mark("handoffOpened");
                        }}
                      >
                        Request my team plan <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                    <BookButton
                      size="sm"
                      prefill={{
                        markets: handoff.markets,
                        businessType: handoff.businessType,
                        services: servicesForInterest(handoff.interest),
                        notes: handoff.notes,
                      }}
                    />
                  </div>
                )}
              </ConversationContent>
              <ConversationScrollButton aria-label="Scroll to latest message" />
            </Conversation>
          )}
          {failed && (
            <p role="alert" className="assistant-error">
              Omnikom Advisor is unavailable right now. You can still use the{" "}
              <Link to="/get-started" search={{ interest: knownInterest ?? "production-team" }}>
                Get Started form
              </Link>
              .
            </p>
          )}
          {(!isHero || hasConversation) && (
            <div className="assistant-choices" aria-label="Suggested questions">
              {quickReplies.map((choice) => (
                <Button
                  key={choice}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="assistant-choice"
                  disabled={busy}
                  onClick={() => void submit(choice)}
                >
                  {choice}
                </Button>
              ))}
            </div>
          )}
          <PromptInput className="assistant-composer" onSubmit={({ text }) => submit(text)}>
            <PromptInputTextarea
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              placeholder={
                isHero ? "What does your real estate team need?" : "Ask about pricing or services…"
              }
              aria-label="Message Omnikom"
            />
            <PromptInputFooter className="justify-between">
              <span
                className="assistant-mode"
                data-mode={!ready ? "loading" : enquiryMode ? "enquiry" : "pricing"}
              >
                Omnikom Advisor · automated assistant
              </span>
              <PromptInputSubmit
                status={typing ? "streaming" : "ready"}
                onStop={stopAnswer}
                disabled={!busy && !draft.trim()}
                aria-label={busy ? "Stop answer" : "Send message"}
              />
            </PromptInputFooter>
          </PromptInput>
          {!isHero && (
            <p className="assistant-human-link">
              <Button variant="link" size="sm" disabled={busy} onClick={beginEnquiry}>
                Start an inquiry <ArrowRight aria-hidden="true" />
              </Button>{" "}
              Prefer a person?{" "}
              <Link to="/get-started" search={{ interest: knownInterest ?? "production-team" }}>
                Talk to our team
              </Link>
            </p>
          )}
        </div>
      )}
      {isHero && !hasConversation && (
        <div className="hero-question-options" aria-label="Suggested questions">
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void submit("What does cold calling cost?")}
          >
            Explore pricing
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void submit("What services do you offer?")}
          >
            Explore services
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={beginEnquiry}>
            Build my team <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      )}
      {isHero && (
        <p className="hero-helper-note">
          Answers come from our published pricing and services.
          {hasConversation && (
            <>
              {" "}
              <Button variant="link" size="sm" disabled={busy} onClick={beginEnquiry}>
                Start an inquiry
              </Button>
            </>
          )}
        </p>
      )}
    </section>
  );
}
