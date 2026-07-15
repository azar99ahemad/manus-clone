"use client";

import { useMemo, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { AgentStatus } from "@/components/chat/agent-status";
import { ChatSidebar } from "@/components/chat/sidebar";
import { CommandPalette } from "@/components/chat/command-palette";
import { FileDropzone } from "@/components/chat/file-dropzone";
import { MessageBubble } from "@/components/chat/message-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useManusChat } from "@/hooks/use-manus-chat";
import type { UploadedFile } from "@/lib/types";

export function ChatPanel() {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const {
    chats,
    activeChat,
    activeChatId,
    setActiveChatId,
    messages,
    agentStatus,
    toolTimeline,
    loading,
    createChat,
    renameChat,
    deleteChat,
    sendMessage,
    exportConversation,
  } = useManusChat();

  const commands = useMemo(
    () => [
      { label: "New conversation", action: () => void createChat() },
      { label: "Export conversation", action: exportConversation },
      { label: "Open settings", action: () => (window.location.href = "/settings") },
      { label: "Toggle command palette", action: () => setPaletteOpen((open) => !open) },
    ],
    [createChat, exportConversation],
  );

  return (
    <>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} commands={commands} />
      <PanelGroup direction="horizontal" className="h-screen w-screen bg-zinc-950 text-zinc-100">
        <Panel defaultSize={25} minSize={18} maxSize={35}>
          <ChatSidebar
            chats={chats}
            activeChatId={activeChatId}
            onCreate={() => void createChat()}
            onSelect={setActiveChatId}
            onRename={(id, title) => void renameChat(id, title)}
            onDelete={(id) => void deleteChat(id)}
          />
        </Panel>
        <PanelResizeHandle className="w-px bg-zinc-800" />
        <Panel>
          <main className="flex h-full flex-col">
            <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">{activeChat?.title ?? "New chat"}</h2>
                <p className="text-xs text-zinc-400">Ctrl/Cmd + K for command palette</p>
              </div>
              <AgentStatus status={agentStatus} />
            </header>
            <section className="grid flex-1 grid-cols-1 gap-0 overflow-hidden lg:grid-cols-[1fr_280px]">
              <div className="space-y-3 overflow-y-auto p-4">
                {messages.length === 0 ? (
                  <p className="text-sm text-zinc-400">Ask anything. Enable agent mode by asking for search/research/weather/URL tasks.</p>
                ) : (
                  messages.map((message) => <MessageBubble key={message.id} message={message} />)
                )}
              </div>
              <aside className="hidden border-l border-zinc-800 bg-zinc-900/40 p-3 lg:block">
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">Tool timeline</h3>
                <div className="space-y-2 text-xs text-zinc-300">
                  {toolTimeline.length ? toolTimeline.map((item, index) => <p key={`${item}-${index}`}>{item}</p>) : "No tool executions yet."}
                </div>
              </aside>
            </section>
            <footer className="space-y-3 border-t border-zinc-800 p-4">
              <FileDropzone
                files={files}
                onFiles={(incoming) => setFiles((previous) => [...previous, ...incoming])}
                onRemove={(name) => setFiles((previous) => previous.filter((file) => file.name !== name))}
              />
              <div className="flex gap-2">
                <Textarea
                  placeholder="Message Manus clone..."
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="min-h-[90px]"
                />
                <Button
                  variant="primary"
                  disabled={!text.trim() || loading}
                  onClick={() => {
                    const content = text.trim();
                    if (!content) return;
                    void sendMessage(content, files);
                    setText("");
                    setFiles([]);
                  }}
                >
                  {loading ? "Streaming..." : "Send"}
                </Button>
              </div>
            </footer>
          </main>
        </Panel>
      </PanelGroup>
    </>
  );
}
