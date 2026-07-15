import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteConversation, listMessages, renameConversation } from "@/lib/db/repository";
import { getUserId } from "@/lib/server-auth";

const renameSchema = z.object({ title: z.string().min(1).max(120) });

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId();
  const { id } = await params;
  const messages = await listMessages(userId, id);
  return NextResponse.json({ messages });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId();
  const { id } = await params;
  const parsed = renameSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid title" }, { status: 400 });
  }

  await renameConversation(userId, id, parsed.data.title);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getUserId();
  const { id } = await params;
  await deleteConversation(userId, id);
  return NextResponse.json({ ok: true });
}
