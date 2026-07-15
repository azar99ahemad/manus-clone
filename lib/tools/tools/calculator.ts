import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ expression: z.string().min(1) });

export class CalculatorTool implements Tool<z.infer<typeof schema>> {
  name = "calculator";
  description = "Evaluates arithmetic expressions safely.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const safe = input.expression.trim();
    if (!/^[0-9+\-*/().\s%]+$/.test(safe)) {
      return { ok: false, output: "Only arithmetic expressions are supported." };
    }

    const value = Function(`"use strict"; return (${safe});`)();
    return { ok: true, output: String(value) };
  }
}
