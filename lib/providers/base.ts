import type { ChatMessage, ProviderName } from "@/lib/types";

export interface ProviderRequest {
  model: string;
  messages: Pick<ChatMessage, "role" | "content">[];
  apiKey?: string;
}

export interface AIProvider {
  name: ProviderName;
  stream(request: ProviderRequest): AsyncGenerator<string, void, unknown>;
}

export async function* streamText(text: string, chunkSize = 14) {
  for (let i = 0; i < text.length; i += chunkSize) {
    yield text.slice(i, i + chunkSize);
    await new Promise((resolve) => setTimeout(resolve, 12));
  }
}
