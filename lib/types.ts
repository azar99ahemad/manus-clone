export type ProviderName = "openrouter" | "groq" | "gemini" | "ollama";

export type ModelRoutingHint = "simple" | "reasoning" | "coding";

export type AgentStatus =
  | "thinking"
  | "searching"
  | "reading_website"
  | "writing"
  | "finished"
  | "error";

export interface ChatConversation {
  id: string;
  userId: string;
  title: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  status?: AgentStatus;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface UserSettings {
  userId: string;
  provider: ProviderName;
  model: string;
  apiKeys: Partial<Record<ProviderName | "tavily" | "serper", string>>;
  showIntermediateSteps: boolean;
  theme: "dark" | "light" | "system";
  updatedAt: string;
}

export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  textContent?: string;
  previewUrl?: string;
}

export interface AgentEvent {
  type: "status" | "token" | "tool" | "done" | "error";
  payload: Record<string, unknown>;
}

export interface ToolExecutionResult {
  ok: boolean;
  output: string;
  metadata?: Record<string, unknown>;
}
