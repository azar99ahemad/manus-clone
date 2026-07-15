import type { AIProvider } from "@/lib/providers/base";
import { GeminiProvider } from "@/lib/providers/gemini";
import { GroqProvider } from "@/lib/providers/groq";
import { OpenRouterProvider } from "@/lib/providers/openrouter";

const providers: Record<string, AIProvider> = {
  openrouter: new OpenRouterProvider(),
  groq: new GroqProvider(),
  gemini: new GeminiProvider(),
  ollama: {
    name: "ollama",
    async *stream() {
      yield "Ollama provider scaffolded. Configure OLLAMA_BASE_URL integration to enable local models.";
    },
  },
};

export function getProvider(name: string): AIProvider {
  return providers[name] ?? providers.openrouter;
}
