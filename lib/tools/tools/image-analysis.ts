import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ name: z.string(), mimeType: z.string(), size: z.number() });

export class ImageAnalysisTool implements Tool<z.infer<typeof schema>> {
  name = "image_analysis";
  description = "Performs baseline metadata analysis for uploaded images.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    return {
      ok: true,
      output: `Image \"${input.name}\" (${input.mimeType}) uploaded successfully, ${input.size} bytes.`,
      metadata: { kind: "metadata" },
    };
  }
}
