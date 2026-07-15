import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";
import { htmlToText } from "html-to-text";
import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ url: z.string().url() });

export class UrlReaderTool implements Tool<z.infer<typeof schema>> {
  name = "url_reader";
  description = "Reads webpages and extracts readable text.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const response = await fetch(input.url);
    if (!response.ok) {
      return { ok: false, output: `Failed to fetch URL (${response.status}).` };
    }

    const html = await response.text();
    const dom = new JSDOM(html, { url: input.url });
    const article = new Readability(dom.window.document).parse();
    const raw = article?.textContent || htmlToText(html, { wordwrap: false });

    return {
      ok: true,
      output: raw.slice(0, 9000),
      metadata: { title: article?.title ?? "Untitled" },
    };
  }
}
