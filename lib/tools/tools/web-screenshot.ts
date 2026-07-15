import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ url: z.string().url() });

export class WebScreenshotTool implements Tool<z.infer<typeof schema>> {
  name = "webpage_screenshot";
  description = "Returns a screenshot URL for a webpage.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const preview = `https://image.thum.io/get/width/1200/noanimate/${encodeURIComponent(input.url)}`;
    return { ok: true, output: preview, metadata: { screenshotUrl: preview } };
  }
}
