"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MODEL_SUGGESTIONS, toTitleFromPrompt } from "@/lib/utils";
import type { AgentStatus, ChatConversation, ChatMessage, UploadedFile, UserSettings } from "@/lib/types";

const fallbackSettings: UserSettings = {
  userId: "demo-user",
  provider: "openrouter",
  model: MODEL_SUGGESTIONS.simple,
  apiKeys: {},
  showIntermediateSteps: true,
  theme: "dark",
  updatedAt: new Date(0).toISOString(),
};

export function useManusChat() {
  const [chats, setChats] = useState<ChatConversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [settings, setSettings] = useState<UserSettings>(fallbackSettings);
  const [toolTimeline, setToolTimeline] = useState<string[]>([]);
  const [agentStatus, setAgentStatus] = useState<AgentStatus | "idle">("idle");
  const [loading, setLoading] = useState(false);

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId) ?? null,
    [activeChatId, chats],
  );

  const loadChats = useCallback(async () => {
    const response = await fetch("/api/chats");
    const data = (await response.json()) as { chats: ChatConversation[] };
    setChats(data.chats ?? []);
    if (!activeChatId && data.chats?.[0]) {
      setActiveChatId(data.chats[0].id);
    }
  }, [activeChatId]);

  const loadSettings = useCallback(async () => {
    const response = await fetch("/api/settings");
    const data = (await response.json()) as { settings: UserSettings };
    if (data.settings) setSettings(data.settings);
  }, []);

  const loadMessages = useCallback(async (chatId: string) => {
    const response = await fetch(`/api/chats/${chatId}`);
    const data = (await response.json()) as { messages: ChatMessage[] };
    setMessages(data.messages ?? []);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadChats();
    void loadSettings();
  }, [loadChats, loadSettings]);

  useEffect(() => {
    if (activeChatId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void loadMessages(activeChatId);
    }
  }, [activeChatId, loadMessages]);

  const createChat = useCallback(async (title?: string) => {
    const response = await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title || "New conversation" }),
    });
    const data = (await response.json()) as { chat: ChatConversation };
    if (data.chat) {
      setChats((previous) => [data.chat, ...previous]);
      setActiveChatId(data.chat.id);
      setMessages([]);
      return data.chat;
    }
    return null;
  }, []);

  const renameChat = useCallback(async (chatId: string, title: string) => {
    await fetch(`/api/chats/${chatId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setChats((previous) => previous.map((chat) => (chat.id === chatId ? { ...chat, title } : chat)));
  }, []);

  const deleteChat = useCallback(async (chatId: string) => {
    await fetch(`/api/chats/${chatId}`, { method: "DELETE" });
    setChats((previous) => previous.filter((chat) => chat.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  }, [activeChatId]);

  const sendMessage = useCallback(
    async (content: string, files: UploadedFile[]) => {
      let chatId = activeChatId;
      if (!chatId) {
        const newChat = await createChat(toTitleFromPrompt(content));
        chatId = newChat?.id ?? null;
      }
      if (!chatId) return;

      const optimistic: ChatMessage = {
        id: crypto.randomUUID(),
        conversationId: chatId,
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };
      setMessages((previous) => [...previous, optimistic]);

      const assistantId = crypto.randomUUID();
      setMessages((previous) => [
        ...previous,
        {
          id: assistantId,
          conversationId: chatId!,
          role: "assistant",
          content: "",
          createdAt: new Date().toISOString(),
        },
      ]);

      setLoading(true);
      setToolTimeline([]);
      setAgentStatus("thinking");

      const response = await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          filesText: files.map((file) => file.textContent ?? "").filter(Boolean),
        }),
      });

      if (!response.body) {
        setLoading(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        pending += decoder.decode(value, { stream: true });
        const events = pending.split("\n\n");
        pending = events.pop() ?? "";

        for (const event of events) {
          if (!event.startsWith("data: ")) continue;
          const payload = JSON.parse(event.replace(/^data: /, "")) as {
            type: string;
            payload: Record<string, unknown>;
          };

          if (payload.type === "token") {
            const token = String(payload.payload.token ?? "");
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantId ? { ...message, content: message.content + token } : message,
              ),
            );
          }

          if (payload.type === "status") {
            setAgentStatus(String(payload.payload.status ?? "thinking") as AgentStatus);
          }

          if (payload.type === "tool") {
            setToolTimeline((previous) => [
              ...previous,
              `${String(payload.payload.name)}: ${String(payload.payload.output).slice(0, 180)}`,
            ]);
          }
        }
      }

      setLoading(false);
      void loadChats();
    },
    [activeChatId, createChat, loadChats],
  );

  const exportConversation = useCallback(() => {
    if (!activeChat) return;
    const blob = new Blob([JSON.stringify({ chat: activeChat, messages }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${activeChat.title.replace(/\s+/g, "-").toLowerCase() || "conversation"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [activeChat, messages]);

  return {
    chats,
    activeChat,
    activeChatId,
    setActiveChatId,
    messages,
    settings,
    setSettings,
    agentStatus,
    toolTimeline,
    loading,
    createChat,
    renameChat,
    deleteChat,
    sendMessage,
    exportConversation,
    refreshSettings: loadSettings,
  };
}
