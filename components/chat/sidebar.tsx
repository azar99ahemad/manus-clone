"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ChatConversation } from "@/lib/types";

export function ChatSidebar({
  chats,
  activeChatId,
  onCreate,
  onSelect,
  onRename,
  onDelete,
}: {
  chats: ChatConversation[];
  activeChatId: string | null;
  onCreate: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => chats.filter((chat) => chat.title.toLowerCase().includes(search.trim().toLowerCase())),
    [chats, search],
  );

  return (
    <aside className="flex h-full flex-col border-r border-zinc-800 bg-zinc-950/60 p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="text-sm font-semibold text-zinc-200">Manus Clone</h1>
        <Button size="icon" variant="ghost" onClick={onCreate}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="relative mb-3">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-zinc-500" />
        <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-8" placeholder="Search chats" />
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto">
        {filtered.map((chat) => (
          <div
            key={chat.id}
            className={cn(
              "group flex items-center justify-between rounded-md px-2 py-2 text-sm",
              activeChatId === chat.id ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:bg-zinc-900",
            )}
          >
            <button className="flex-1 truncate text-left" onClick={() => onSelect(chat.id)}>
              {chat.title}
            </button>
            <div className="flex items-center opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                className="p-1"
                onClick={() => {
                  const title = window.prompt("Rename conversation", chat.title);
                  if (title?.trim()) onRename(chat.id, title.trim());
                }}
              >
                ✎
              </button>
              <button type="button" className="p-1" onClick={() => onDelete(chat.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
