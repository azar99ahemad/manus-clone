import { AIProvider, ProviderRequest, streamText } from "@/lib/providers/base";

export class GeminiProvider implements AIProvider {
  name = "gemini" as const;

  async *stream(request: ProviderRequest) {
    if (!request.apiKey) {
      yield* streamText("Gemini key missing. Add it in Settings.");
      return;
    }

    const prompt = request.messages.map((message) => `${message.role}: ${message.content}`).join("\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${request.model}:generateContent?key=${request.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );

    if (!response.ok) {
      yield* streamText(`Gemini error (${response.status}).`);
      return;
    }

    const json = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("\n") ?? "";
    yield* streamText(text || "No response generated.");
  }
}
