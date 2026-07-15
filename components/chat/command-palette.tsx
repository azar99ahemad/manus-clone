"use client";

import { useEffect, useMemo, useState } from "react";

export function CommandPalette({
  open,
  onOpenChange,
  commands,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Array<{ label: string; action: () => void }>;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
      if (event.key === "Escape") onOpenChange(false);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange, open]);

  const filtered = useMemo(
    () => commands.filter((command) => command.label.toLowerCase().includes(query.toLowerCase())),
    [commands, query],
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-20">
      <div className="w-full max-w-xl rounded-lg border border-zinc-800 bg-zinc-950 p-3 shadow-2xl">
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mb-2 w-full rounded border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none"
          placeholder="Type a command..."
        />
        <div className="max-h-72 space-y-1 overflow-y-auto">
          {filtered.map((command) => (
            <button
              key={command.label}
              className="w-full rounded px-3 py-2 text-left text-sm hover:bg-zinc-800"
              onClick={() => {
                command.action();
                onOpenChange(false);
                setQuery("");
              }}
            >
              {command.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
