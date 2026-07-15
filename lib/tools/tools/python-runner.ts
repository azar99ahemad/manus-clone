import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ code: z.string().min(1) });

export class PythonRunnerTool implements Tool<z.infer<typeof schema>> {
  name = "python_runner";
  description = "Runs a safe Python-expression subset (no imports, I/O, or shell).";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const expression = input.code.trim().replace(/^print\(([\s\S]*)\)$/, "$1");
    if (!/^[0-9+\-*/().\s%]+$/.test(expression)) {
      return {
        ok: false,
        output: "Sandbox only allows arithmetic expressions in this runtime-safe Python subset.",
      };
    }

    const result = Function(`"use strict"; return (${expression});`)();
    return { ok: true, output: String(result) };
  }
}
