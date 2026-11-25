import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, RotateCcw, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Button } from "@/components/ui/button";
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
import {
  faqChoices,
  getScriptedReply,
  saveHandoff,
  type AdvisorHandoff,
  type AssistantProgress,
} from "@/lib/advisor-script";
import { enquiryChoices, isSiteQuestion, shouldUseEnquiryScript } from "@/lib/helper-routing";
import type { AdvisorState, Engine } from "@/lib/advisor-engine";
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
const unavailable =
  "Omnikom Advisor is unavailable right now. You can still use the Get Started form.";
const transport = new DefaultChatTransport({
  api: "/api/public/site-helper",
  fetch: async (input, init) => {
    const response = await fetch(input, init);
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { message?: string };
      throw new Error(body.message ?? unavailable);
    }
    return response;
  },
});
const defaultHandoff: AdvisorHandoff = { interest: "production-team" };

/** Typed questions are answered in the browser by the Advisor engine. Flip to true to let questions the engine cannot answer go to the old server helper. */
const SERVER_FALLBACK = false;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
/** A short, length-based pause so the reply reads like someone typing it. */
const typingDelay = (text: string) => Math.min(900, 350 + text.length * 4);

let enginePromise: Promise<{ engine: Engine; initialState: () => AdvisorState }> | undefined;
/** The engine is its own chunk: it loads on the first Advisor open or question, not with the page. */
function loadEngine() {
  enginePromise ??= import("@/lib/advisor-engine").then((mod) => ({
    engine: mod.getEngine(),
    initialState: mod.initialState,
  }));
  return enginePromise;
}

export function AssistantCard({ variant = "panel" }: { variant?: "panel" | "hero" }) {
  const isHero = variant === "hero";
  const [isDesktop, setIsDesktop] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [draft, setDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [quickReplies, setQuickReplies] = useState(faqChoices);
  const [progress, setProgress] = useState<AssistantProgress>({ flow: "idle", step: 0 });
  const [enquiryMode, setEnquiryMode] = useState(false);
  const [handoff, setHandoff] = useState<AdvisorHandoff | undefined>();
  const [typing, setTyping] = useState(false);
  const engineState = useRef<AdvisorState | undefined>(undefined);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastDraft = useRef("");
  const { messages, setMessages, sendMessage, status, stop, clearError } = useChat({
    transport,
    messages: [opening],
    onError: (error) => {
      setErrorMessage(error.message || unavailable);
      setDraft(lastDraft.current);
    },
  });
  const busy = typing || status === "submitted" || status === "streaming";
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
    if (panelOpen && !busy) inputRef.current?.focus({ preventScroll: true });
  }, [panelOpen, busy]);

  function appendScript(text: string) {
    const reply = getScriptedReply(text, progress);
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] },
      { id: crypto.randomUUID(), role: "assistant", parts: [{ type: "text", text: reply.text }] },
    ]);
    setEnquiryMode(true);
    void loadEngine().then(({ engine, initialState }) => {
      engineState.current = engine.observe(engineState.current ?? initialState(), text);
    });
    setProgress(reply.progress);
    setQuickReplies(reply.quickReplies);
    setHandoff(reply.showContactLink ? (reply.handoff ?? defaultHandoff) : undefined);
  }

  async function answerWithEngine(text: string) {
    setTyping(true);
    setQuickReplies([]);
    setHandoff(undefined);
    try {
      const { engine, initialState } = await loadEngine();
      const { state, reply } = engine.respond(engineState.current ?? initialState(), text);
      if (SERVER_FALLBACK && reply.band === "fallback") {
        setTyping(false);
        await sendMessage({ text });
        return;
      }
      engineState.current = state;
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] },
      ]);
      await wait(typingDelay(reply.text));
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", parts: [{ type: "text", text: reply.text }] },
      ]);
      setQuickReplies(reply.choices);
      setHandoff(reply.showContactLink ? (reply.handoff ?? defaultHandoff) : undefined);
    } catch {
      setErrorMessage(unavailable);
      setDraft(text);
    } finally {
      setTyping(false);
    }
  }

  async function submit(value: string) {
    const text = value.trim();
    if (!text || busy) return;
    clearError();
    setErrorMessage("");
    lastDraft.current = text;
    setDraft("");
    if (
      shouldUseEnquiryScript(text, progress) ||
      (enquiryMode && quickReplies.includes(text) && !isSiteQuestion(text))
    ) {
      appendScript(text);
    } else {
      await answerWithEngine(text);
    }
    inputRef.current?.focus({ preventScroll: true });
  }

  function beginEnquiry() {
    if (busy) return;
    setEnquiryMode(true);
    setProgress({ flow: "idle", step: 0 });
    setHandoff(undefined);
    setQuickReplies(enquiryChoices);
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [{ type: "text", text: "Let's plan your team. What would you like help with?" }],
      },
    ]);
    inputRef.current?.focus({ preventScroll: true });
  }

  function startOver() {
    engineState.current = undefined;
    setMessages([opening]);
    clearError();
    setErrorMessage("");
    setQuickReplies(faqChoices);
    setProgress({ flow: "idle", step: 0 });
    setEnquiryMode(false);
    setHandoff(undefined);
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
                {(typing || status === "submitted") && <Shimmer>One moment…</Shimmer>}
                {handoff && (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      to="/get-started"
                      search={{ interest: handoff.interest }}
                      onClick={() => saveHandoff(handoff)}
                    >
                      Request my team plan <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </ConversationContent>
              <ConversationScrollButton aria-label="Scroll to latest message" />
            </Conversation>
          )}
          {errorMessage && (
            <p role="alert" className="assistant-error">
              {errorMessage}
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
              <span className="assistant-mode">
                {enquiryMode ? "Team planning" : "Pricing & services"}
              </span>
              <PromptInputSubmit
                status={status}
                onStop={() => void stop()}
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
              <Link to="/get-started" search={{ interest: "production-team" }}>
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
