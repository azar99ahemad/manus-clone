import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ query: z.string().min(2) });

export class WebSearchTool implements Tool<z.infer<typeof schema>> {
  name = "web_search";
  description = "Searches the web with Tavily and DuckDuckGo fallback.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const tavilyKey = process.env.TAVILY_API_KEY;
    if (tavilyKey) {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: tavilyKey, query: input.query, max_results: 5 }),
      });

      if (response.ok) {
        const json = (await response.json()) as { results?: Array<{ title: string; url: string; content: string }> };
        const lines = (json.results ?? []).map((item) => `- ${item.title} (${item.url})\n  ${item.content}`);
        return { ok: true, output: lines.join("\n") || "No Tavily results." };
      }
    }

    const ddg = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(input.query)}&format=json&no_html=1&skip_disambig=1`,
    );
    if (!ddg.ok) {
      return { ok: false, output: `Search failed (${ddg.status}).` };
    }

    const json = (await ddg.json()) as { AbstractText?: string; RelatedTopics?: Array<{ Text?: string; FirstURL?: string }> };
    const list = (json.RelatedTopics ?? [])
      .flatMap((topic) => (topic.Text && topic.FirstURL ? [`- ${topic.Text} (${topic.FirstURL})`] : []))
      .slice(0, 5)
      .join("\n");

    return { ok: true, output: json.AbstractText || list || "No search results." };
  }
}
