import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ text: z.string().min(1) });

export class CsvReaderTool implements Tool<z.infer<typeof schema>> {
  name = "csv_reader";
  description = "Reads CSV text and returns a compact preview.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const lines = input.text.split(/\r?\n/).filter(Boolean).slice(0, 20);
    return { ok: true, output: lines.join("\n") };
  }
}
