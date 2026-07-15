import { AIProvider, ProviderRequest, streamText } from "@/lib/providers/base";

export class OpenRouterProvider implements AIProvider {
  name = "openrouter" as const;

  async *stream(request: ProviderRequest) {
    if (!request.apiKey) {
      yield* streamText("OpenRouter key missing. Add it in Settings to use free OpenRouter models.");
      return;
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + request.apiKey,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      yield* streamText(`OpenRouter error (${response.status}).`);
      return;
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json.choices?.[0]?.message?.content ?? "No response generated.";
    yield* streamText(text);
  }
}
