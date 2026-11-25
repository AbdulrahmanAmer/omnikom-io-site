// Omnikom Advisor, server side (Cloudflare Pages Function /api/public/site-helper).
// Answers typed questions with Claude, grounded only in the site's own text (knowledge.json, built from src/lib by
// deploy/build-knowledge.ts). With no ANTHROPIC_API_KEY, or when the AI service fails or declines, it answers from the
// site's own FAQ wording instead (src/lib/advisor-answers.ts), so a visitor always gets an answer.
// Output is the AI SDK UI message stream the chat card (useChat) already reads.
// Logs one line per request with the outcome only; never the visitor's words.
import Anthropic from "@anthropic-ai/sdk";
import { createUIMessageStream, createUIMessageStreamResponse, validateUIMessages } from "ai";
import { answerFromSite } from "../../src/lib/advisor-answers.ts";

const DEFAULT_MODEL = "claude-opus-5-5";
const MAX_BODY = 40000;
const MAX_MESSAGES = 60;
const HISTORY_SENT = 12; // only the latest turns go to the model, which bounds the cost of a long chat
const PER_IP_LIMIT = 20; // questions per IP per 10 minutes, best effort (in-isolate)
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();

const json = (body, status) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });

function limited(request, limit) {
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

const textOf = (message) =>
  message.parts
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("\n")
    .trim();

/** Chat history as Claude messages: text only, starting with a visitor turn, same-role turns merged. */
export function toClaudeMessages(messages) {
  const out = [];
  for (const m of messages.slice(-HISTORY_SENT)) {
    const text = textOf(m).slice(0, 4000);
    if (!text || (m.role !== "user" && m.role !== "assistant")) continue;
    if (!out.length && m.role !== "user") continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += "\n\n" + text;
    else out.push({ role: m.role, content: text });
  }
  return out;
}

/**
 * @param {Request} request
 * @param {{ANTHROPIC_API_KEY?: string, ADVISOR_MODEL?: string, ADVISOR_RATE_LIMIT?: string}} env
 * @param {{instructions: string, facts: Array<{question: string, answer: string, keywords?: string[]}>}} knowledge
 * @param {{fetch?: typeof fetch}} [options] fetch is replaceable for tests
 */
export async function handleAdvisor(request, env, knowledge, options = {}) {
  const t0 = Date.now();
  const log = { outcome: "", mode: "" };
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) {
      log.outcome = "origin";
      return json({ message: "Request origin not allowed." }, 403);
    }
    let messages;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) {
        log.outcome = "too-long";
        return json({ message: "This conversation is too long. Start a new conversation." }, 400);
      }
      const body = JSON.parse(raw);
      if (
        !Array.isArray(body.messages) ||
        !body.messages.length ||
        body.messages.length > MAX_MESSAGES
      )
        throw new Error("messages");
      messages = await validateUIMessages({ messages: body.messages });
      const allowed = new Set(["text", "reasoning", "step-start"]);
      if (messages.some((m) => m.role === "system" || m.parts.some((p) => !allowed.has(p.type))))
        throw new Error("parts");
      if (messages.at(-1)?.role !== "user" || !textOf(messages.at(-1))) throw new Error("question");
    } catch {
      log.outcome = "invalid";
      return json({ message: "Please send a valid pricing or service question." }, 400);
    }
    const limit =
      Number(env.ADVISOR_RATE_LIMIT) > 0 ? Number(env.ADVISOR_RATE_LIMIT) : PER_IP_LIMIT;
    if (limited(request, limit)) {
      log.outcome = "rate";
      return json(
        {
          message:
            "You've asked a lot of questions in a short time. Please wait a few minutes, or use the Get Started form.",
        },
        429,
      );
    }

    const question = textOf(messages.at(-1));
    const scripted = () => answerFromSite(question, knowledge.facts).text;
    const key = env.ANTHROPIC_API_KEY;

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        const id = "advisor-" + Date.now().toString(36);
        writer.write({ type: "start" });
        writer.write({ type: "text-start", id });
        let wrote = false;
        const send = (delta) => {
          if (!delta) return;
          wrote = true;
          writer.write({ type: "text-delta", id, delta });
        };
        if (!key) {
          log.mode = "scripted";
          send(scripted());
        } else {
          log.mode = "claude";
          try {
            const client = new Anthropic({
              apiKey: key,
              maxRetries: 1,
              timeout: 45000,
              ...(options.fetch ? { fetch: options.fetch } : {}),
            });
            const claude = client.beta.messages.stream({
              model: env.ADVISOR_MODEL || DEFAULT_MODEL,
              max_tokens: 2000,
              betas: ["server-side-fallback-2026-07-01"],
              fallbacks: "default",
              output_config: { effort: "low" },
              system: [
                {
                  type: "text",
                  text: knowledge.instructions,
                  cache_control: { type: "ephemeral" },
                },
              ],
              messages: toClaudeMessages(messages),
            });
            for await (const event of claude) {
              if (event.type === "content_block_delta" && event.delta.type === "text_delta")
                send(event.delta.text);
            }
            const final = await claude.finalMessage();
            log.stop = final.stop_reason;
            log.model = final.model;
            log.tokens_in = final.usage?.input_tokens;
            log.tokens_cached = final.usage?.cache_read_input_tokens;
            log.tokens_out = final.usage?.output_tokens;
            if (final.stop_reason === "refusal") {
              log.mode = "claude-refused";
              send((wrote ? "\n\n" : "") + scripted());
            } else if (!wrote) {
              log.mode = "claude-empty";
              send(scripted());
            }
          } catch (e) {
            log.mode = "claude-failed";
            log.error =
              e instanceof Anthropic.APIError
                ? "api " + (e.status ?? "?")
                : String(e?.name || "Error");
            send((wrote ? "\n\n" : "") + scripted());
          }
        }
        writer.write({ type: "text-end", id });
        writer.write({ type: "finish" });
        log.outcome = "ok";
        log.ms = Date.now() - t0;
        console.log("[advisor] " + JSON.stringify(log));
      },
      onError: () =>
        "Omnikom Advisor is unavailable right now. You can still use the Get Started form.",
    });
    return createUIMessageStreamResponse({
      stream,
      headers: { "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  } finally {
    if (log.outcome && log.outcome !== "ok") {
      log.ms = Date.now() - t0;
      console.log("[advisor] " + JSON.stringify(log));
    }
  }
}
