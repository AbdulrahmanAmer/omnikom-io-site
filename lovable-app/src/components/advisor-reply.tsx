import { Link } from "@tanstack/react-router";
import type { HTMLAttributes } from "react";

import { parseReply } from "@/lib/advisor-reply-parse";
import { cn } from "@/lib/utils";

/** The Advisor's reply: paragraphs and links to this site. Everything else, including angle brackets, shows as text. */
export function AdvisorReply({ text }: { text: string }) {
  return (
    <div className="advisor-reply size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      {parseReply(text).map((pieces, index) => (
        <p key={index} className="my-2 whitespace-pre-line">
          {pieces.map((piece, at) =>
            piece.kind === "link" ? (
              <Link
                key={at}
                to={piece.to as "/"}
                className="wrap-anywhere font-medium text-primary underline"
              >
                {piece.text}
              </Link>
            ) : (
              piece.text
            ),
          )}
        </p>
      ))}
    </div>
  );
}

/**
 * The chat bubble wrappers. Same classes as ai-elements/message.tsx (Message, MessageContent), copied here
 * because that file also builds the Streamdown markdown renderer, and importing it keeps Streamdown
 * (mermaid, math, code, cjk: about 190 KB gzipped) in the chunk even when MessageResponse is not used.
 */
export function AdvisorMessage({
  className,
  from,
  ...props
}: HTMLAttributes<HTMLDivElement> & { from: "user" | "assistant" | "system" }) {
  return (
    <div
      className={cn(
        "group flex w-full max-w-[95%] flex-col gap-2",
        from === "user" ? "is-user ml-auto justify-end" : "is-assistant",
        className,
      )}
      {...props}
    />
  );
}

export function AdvisorMessageContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "is-user:dark flex w-fit min-w-0 max-w-full flex-col gap-2 overflow-hidden text-sm",
        "group-[.is-user]:ml-auto group-[.is-user]:rounded-lg group-[.is-user]:bg-secondary group-[.is-user]:px-4 group-[.is-user]:py-3 group-[.is-user]:text-foreground",
        "group-[.is-assistant]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}
