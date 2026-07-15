import { NextResponse } from "next/server";
import { z } from "zod";
import { createConversation, listConversations } from "@/lib/db/repository";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getUserId } from "@/lib/server-auth";

const schema = z.object({ title: z.string().min(1).max(120) });

export async function GET() {
  const userId = await getUserId();
  const chats = await listConversations(userId);
  return NextResponse.json({ chats });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  const rate = checkRateLimit(`${userId}:create-chat`, 20, 60_000);
  if (!rate.ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const json = await request.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const chat = await createConversation(userId, parsed.data.title);
  return NextResponse.json({ chat });
}
