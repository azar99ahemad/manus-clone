import { z } from "zod";
import { addMemory, listMemories } from "@/lib/db/repository";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ userId: z.string().min(1), content: z.string().optional() });

export class MemoryTool implements Tool<z.infer<typeof schema>> {
  name = "memory";
  description = "Reads/writes long-term user memory in Supabase.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    if (input.content) {
      await addMemory(input.userId, input.content);
    }

    const memories = await listMemories(input.userId);
    return { ok: true, output: memories.join("\n") || "No memory saved yet." };
  }
}
