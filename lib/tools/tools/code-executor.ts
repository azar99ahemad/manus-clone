import vm from "node:vm";
import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ code: z.string().min(1) });

export class CodeExecutorTool implements Tool<z.infer<typeof schema>> {
  name = "code_executor";
  description = "Executes JavaScript in a constrained VM sandbox.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const sandbox = { Math };
    const script = new vm.Script(input.code);
    const result = script.runInNewContext(sandbox, { timeout: 1000 });
    return { ok: true, output: typeof result === "string" ? result : JSON.stringify(result) };
  }
}
