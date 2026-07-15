import { NextResponse } from "next/server";
import { z } from "zod";
import { runAgentLoop } from "@/lib/agent/loop";
import { appendMessage, getSettings, listMessages } from "@/lib/db/repository";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getUserId } from "@/lib/server-auth";

const schema = z.object({
  content: z.string().min(1),
  filesText: z.array(z.string()).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId();
  const { id } = await params;

  const rate = checkRateLimit(`${userId}:chat`, 60, 60_000);
  if (!rate.ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid message payload" }, { status: 400 });
  }

  await appendMessage(userId, {
    conversationId: id,
    role: "user",
    content: parsed.data.content,
  });

  const history = await listMessages(userId, id);
  const settings = await getSettings(userId);
  let finalAnswer = "";

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const event of runAgentLoop({
          userId,
          settings,
          messages: history,
          filesText: parsed.data.filesText,
        })) {
          if (event.type === "token") {
            finalAnswer += String(event.payload.token ?? "");
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }

        await appendMessage(userId, {
          conversationId: id,
          role: "assistant",
          content: finalAnswer || "No output generated.",
        });
      } catch (error) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", payload: { message: error instanceof Error ? error.message : "Streaming failed" } })}\n\n`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
