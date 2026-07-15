import { AIProvider, ProviderRequest, streamText } from "@/lib/providers/base";

export class GroqProvider implements AIProvider {
  name = "groq" as const;

  async *stream(request: ProviderRequest) {
    if (!request.apiKey) {
      yield* streamText("Groq key missing. Add it in Settings to continue.");
      return;
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
      yield* streamText(`Groq error (${response.status}).`);
      return;
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    yield* streamText(json.choices?.[0]?.message?.content ?? "No response generated.");
  }
}
