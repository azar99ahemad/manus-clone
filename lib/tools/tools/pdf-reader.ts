import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ text: z.string().min(1) });

export class PdfReaderTool implements Tool<z.infer<typeof schema>> {
  name = "pdf_reader";
  description = "Reads text extracted from uploaded PDF files.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    return { ok: true, output: input.text.slice(0, 9000) };
  }
}
