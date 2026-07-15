import { Markdown } from "@/components/chat/markdown";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const fromUser = message.role === "user";
  return (
    <div className={cn("w-full", fromUser ? "flex justify-end" : "flex justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-xl border p-3",
          fromUser
            ? "border-blue-500/30 bg-blue-600/10 text-zinc-100"
            : "border-zinc-800 bg-zinc-900/70 text-zinc-100",
        )}
      >
        <Markdown content={message.content} />
      </div>
    </div>
  );
}
