import { NextResponse } from "next/server";
import { z } from "zod";
import { getSettings, upsertSettings } from "@/lib/db/repository";
import { getUserId } from "@/lib/server-auth";

const settingsSchema = z.object({
  provider: z.enum(["openrouter", "groq", "gemini", "ollama"]).optional(),
  model: z.string().optional(),
  showIntermediateSteps: z.boolean().optional(),
  theme: z.enum(["dark", "light", "system"]).optional(),
  apiKeys: z
    .object({
      openrouter: z.string().optional(),
      groq: z.string().optional(),
      gemini: z.string().optional(),
      ollama: z.string().optional(),
      tavily: z.string().optional(),
      serper: z.string().optional(),
    })
    .optional(),
});

export async function GET() {
  const userId = await getUserId();
  const settings = await getSettings(userId);
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const settings = await upsertSettings(userId, parsed.data);
  return NextResponse.json({ settings });
}
