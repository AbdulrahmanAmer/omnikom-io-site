import { convertToModelMessages, validateUIMessages, type UIMessage } from "ai";
import { createResponsesCall } from "./ai/responses.server.ts";
import { helperInstructions } from "./helper-knowledge.server";

export async function handleSiteHelper(request: Request) {
  // Public marketing FAQ: no private data or visitor account is read.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ message: "Request origin not allowed." }, { status: 403 });
  let messages: UIMessage[];
  try {
    const raw = await request.text();
    if (raw.length > 40000)
      return Response.json(
        { message: "This conversation is too long. Start a new conversation." },
        { status: 400 },
      );
    const body = JSON.parse(raw) as { messages?: unknown };
    if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > 60)
      throw new Error("Invalid messages");
    messages = await validateUIMessages({ messages: body.messages });
    if (
      messages.some(
        (message) =>
          message.role === "system" ||
          message.parts.some(
            (part) =>
              part.type !== "text" && part.type !== "reasoning" && part.type !== "step-start",
          ),
      )
    )
      throw new Error("Invalid parts");
    if (messages.at(-1)?.role !== "user") throw new Error("Missing question");
  } catch {
    return Response.json(
      { message: "Please send a valid pricing or service question." },
      { status: 400 },
    );
  }
  const key = process.env["LOVABLE_API_KEY"];
  if (!key)
    return Response.json({ message: "Omnikom Advisor is not available yet." }, { status: 401 });
  // Privileged access is limited to server-owned availability state, never user data.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: block, error: blockError } = await supabaseAdmin
    .from("ai_helper_access_state")
    .select("status,message")
    .eq("id", "site-helper")
    .maybeSingle();
  if (blockError)
    return Response.json(
      { message: "Omnikom Advisor could not be reached. The enquiry demo is still available." },
      { status: 503 },
    );
  if (block) return Response.json({ message: block.message }, { status: block.status });
  let failure: { status: number; message: string } | undefined;
  const call = createResponsesCall(
    request,
    {
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      model: "openai/gpt-6-astra",
      onResponse: async (response) => {
        if (response.ok) return;
        let message = "Omnikom Advisor is temporarily unavailable.";
        try {
          const body = (await response.clone().json()) as {
            message?: string;
            error?: { message?: string };
          };
          message = body.message ?? body.error?.message ?? message;
        } catch {
          /* Keep the safe fallback for non-JSON errors. */
        }
        failure = { status: response.status, message };
        if (response.status === 402 || response.status === 403) {
          const { error } = await supabaseAdmin
            .from("ai_helper_access_state")
            .upsert({ id: "site-helper", status: response.status, message });
          if (error) console.error("Could not persist AI pause state", error.code);
        }
      },
    },
    await convertToModelMessages(messages),
    helperInstructions,
  );
  const response = await call.response();
  await call.upstreamReady;
  if (failure) {
    await response.body?.cancel();
    return Response.json({ message: failure.message }, { status: failure.status });
  }
  return response;
}
