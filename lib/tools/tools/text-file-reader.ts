import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ text: z.string().min(1) });

export class TextFileReaderTool implements Tool<z.infer<typeof schema>> {
  name = "text_file_reader";
  description = "Reads plain text uploads.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    return { ok: true, output: input.text.slice(0, 9000) };
  }
}
