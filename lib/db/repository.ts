import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/db/supabase";
import { decryptText, encryptText } from "@/lib/security/crypto";
import type { ChatConversation, ChatMessage, UserSettings } from "@/lib/types";

const memory = {
  conversations: new Map<string, ChatConversation[]>(),
  messages: new Map<string, ChatMessage[]>(),
  settings: new Map<string, UserSettings>(),
  memories: new Map<string, string[]>(),
};

function nowIso() {
  return new Date().toISOString();
}

function defaultSettings(userId: string): UserSettings {
  return {
    userId,
    provider: "openrouter",
    model: "google/gemma-3-27b-it:free",
    apiKeys: {},
    showIntermediateSteps: true,
    theme: "dark",
    updatedAt: nowIso(),
  };
}

export async function listConversations(userId: string) {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return memory.conversations.get(userId) ?? [];
  }

  const { data, error } = await supabase
    .from("conversations")
    .select("id,user_id,title,pinned,created_at,updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    return memory.conversations.get(userId) ?? [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    title: row.title,
    pinned: row.pinned,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function createConversation(userId: string, title: string) {
  const conversation: ChatConversation = {
    id: randomUUID(),
    userId,
    title,
    pinned: false,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    await supabase.from("conversations").insert({
      id: conversation.id,
      user_id: userId,
      title: conversation.title,
      pinned: conversation.pinned,
    });
  }

  const list = memory.conversations.get(userId) ?? [];
  memory.conversations.set(userId, [conversation, ...list]);
  return conversation;
}

export async function renameConversation(userId: string, conversationId: string, title: string) {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    await supabase
      .from("conversations")
      .update({ title, updated_at: nowIso() })
      .eq("id", conversationId)
      .eq("user_id", userId);
  }

  const list = memory.conversations.get(userId) ?? [];
  memory.conversations.set(
    userId,
    list.map((chat) => (chat.id === conversationId ? { ...chat, title, updatedAt: nowIso() } : chat)),
  );
}

export async function deleteConversation(userId: string, conversationId: string) {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    await supabase.from("messages").delete().eq("conversation_id", conversationId).eq("user_id", userId);
    await supabase.from("conversations").delete().eq("id", conversationId).eq("user_id", userId);
  }

  const list = memory.conversations.get(userId) ?? [];
  memory.conversations.set(
    userId,
    list.filter((chat) => chat.id !== conversationId),
  );
  memory.messages.delete(conversationId);
}

export async function listMessages(userId: string, conversationId: string) {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data } = await supabase
      .from("messages")
      .select("id,conversation_id,role,content,status,metadata,created_at")
      .eq("user_id", userId)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (data?.length) {
      return data.map((row) => ({
        id: row.id,
        conversationId: row.conversation_id,
        role: row.role,
        content: row.content,
        status: row.status ?? undefined,
        metadata: (row.metadata as Record<string, unknown> | null) ?? undefined,
        createdAt: row.created_at,
      }));
    }
  }

  return memory.messages.get(conversationId) ?? [];
}

export async function appendMessage(
  userId: string,
  message: Omit<ChatMessage, "id" | "createdAt">,
): Promise<ChatMessage> {
  const record: ChatMessage = {
    ...message,
    id: randomUUID(),
    createdAt: nowIso(),
  };

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    await supabase.from("messages").insert({
      id: record.id,
      user_id: userId,
      conversation_id: record.conversationId,
      role: record.role,
      content: record.content,
      status: record.status,
      metadata: record.metadata,
    });
  }

  const messages = memory.messages.get(record.conversationId) ?? [];
  memory.messages.set(record.conversationId, [...messages, record]);

  const conversations = memory.conversations.get(userId) ?? [];
  memory.conversations.set(
    userId,
    conversations.map((chat) =>
      chat.id === record.conversationId ? { ...chat, updatedAt: nowIso() } : chat,
    ),
  );

  return record;
}

export async function getSettings(userId: string): Promise<UserSettings> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data } = await supabase
      .from("user_settings")
      .select("provider,model,api_keys,show_intermediate_steps,theme,updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (data) {
      const encrypted = (data.api_keys as Record<string, string> | null) ?? {};
      const apiKeys = Object.fromEntries(
        Object.entries(encrypted).flatMap(([key, value]) => {
          if (!value) return [];
          try {
            return [[key, decryptText(value)]];
          } catch {
            return [];
          }
        }),
      ) as UserSettings["apiKeys"];

      return {
        userId,
        provider: data.provider,
        model: data.model,
        apiKeys,
        showIntermediateSteps: data.show_intermediate_steps,
        theme: data.theme,
        updatedAt: data.updated_at,
      };
    }
  }

  return memory.settings.get(userId) ?? defaultSettings(userId);
}

export async function upsertSettings(userId: string, patch: Partial<UserSettings>) {
  const current = await getSettings(userId);
  const next: UserSettings = {
    ...current,
    ...patch,
    apiKeys: { ...current.apiKeys, ...patch.apiKeys },
    updatedAt: nowIso(),
  };

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const encrypted = Object.fromEntries(
      Object.entries(next.apiKeys).map(([key, value]) => {
        if (!value) return [key, ""];
        try {
          return [key, encryptText(value)];
        } catch {
          return [key, ""];
        }
      }),
    );

    await supabase.from("user_settings").upsert({
      user_id: userId,
      provider: next.provider,
      model: next.model,
      api_keys: encrypted,
      show_intermediate_steps: next.showIntermediateSteps,
      theme: next.theme,
      updated_at: nowIso(),
    });
  }

  memory.settings.set(userId, next);
  return next;
}

export async function listMemories(userId: string) {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data } = await supabase
      .from("memories")
      .select("content")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);
    if (data) return data.map((row) => row.content);
  }

  return memory.memories.get(userId) ?? [];
}

export async function addMemory(userId: string, content: string) {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    await supabase.from("memories").insert({ user_id: userId, content });
  }

  const list = memory.memories.get(userId) ?? [];
  memory.memories.set(userId, [content, ...list].slice(0, 20));
}
