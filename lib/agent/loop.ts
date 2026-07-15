import { getProvider } from "@/lib/providers";
import { getTool } from "@/lib/tools/registry";
import type { AgentEvent, ChatMessage, UserSettings } from "@/lib/types";

function inferTool(prompt: string) {
  const text = prompt.toLowerCase();
  if (text.includes("weather")) return "weather";
  if (text.includes("search") || text.includes("find")) return "web_search";
  if (text.includes("http://") || text.includes("https://")) return "url_reader";
  if (/[0-9]+\s*[+\-*/]\s*[0-9]+/.test(text)) return "calculator";
  return null;
}

export async function* runAgentLoop(params: {
  userId: string;
  messages: ChatMessage[];
  settings: UserSettings;
  maxSteps?: number;
  timeoutMs?: number;
  filesText?: string[];
}): AsyncGenerator<AgentEvent, void, unknown> {
  const maxSteps = params.maxSteps ?? 6;
  const timeoutMs = params.timeoutMs ?? 25_000;
  const started = Date.now();
  const latest = params.messages.at(-1)?.content ?? "";
  const toolOutputs: string[] = [];

  for (let step = 1; step <= maxSteps; step += 1) {
    if (Date.now() - started > timeoutMs) {
      yield { type: "error", payload: { message: "Agent loop timed out." } };
      return;
    }

    yield { type: "status", payload: { status: "thinking", step } };

    const toolName = inferTool(step === 1 ? latest : "");
    if (!toolName) break;

    const tool = getTool(toolName);
    if (!tool) break;

    try {
      yield {
        type: "status",
        payload: {
          status: toolName === "web_search" ? "searching" : toolName === "url_reader" ? "reading_website" : "thinking",
          step,
        },
      };

      const input =
        toolName === "weather"
          ? { location: latest.replace(/.*weather\s*(in|for)?/i, "").trim() || "London" }
          : toolName === "web_search"
            ? { query: latest }
            : toolName === "url_reader"
              ? { url: latest.match(/https?:\/\/\S+/)?.[0] ?? "https://example.com" }
              : { expression: latest.match(/[0-9][0-9+\-*/().\s%]*/)?.[0] ?? "0" };

      const result = await tool.execute(tool.inputSchema.parse(input));
      toolOutputs.push(`[${tool.name}] ${result.output}`);
      yield { type: "tool", payload: { name: tool.name, output: result.output } };
      if (toolName !== "web_search" && toolName !== "url_reader") break;
    } catch (error) {
      yield { type: "error", payload: { message: error instanceof Error ? error.message : "Tool execution failed" } };
      break;
    }
  }

  yield { type: "status", payload: { status: "writing" } };
  const provider = getProvider(params.settings.provider);
  const envApiKeys: Record<string, string | undefined> = {
    openrouter: process.env.OPENROUTER_API_KEY,
    groq: process.env.GROQ_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    ollama: process.env.OLLAMA_BASE_URL,
  };

  const systemContext = [
    "You are Manus AI clone assistant with planner/executor loop.",
    params.filesText?.length ? `Uploaded files:\n${params.filesText.join("\n---\n")}` : "",
    toolOutputs.length ? `Tool observations:\n${toolOutputs.join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const providerMessages = [
    { role: "system" as const, content: systemContext },
    ...params.messages.map((message) => ({ role: message.role, content: message.content })),
  ];

  for await (const token of provider.stream({
    model: params.settings.model,
    messages: providerMessages,
    apiKey: params.settings.apiKeys[params.settings.provider] ?? envApiKeys[params.settings.provider],
  })) {
    yield { type: "token", payload: { token } };
  }

  yield { type: "status", payload: { status: "finished" } };
  yield { type: "done", payload: {} };
}
