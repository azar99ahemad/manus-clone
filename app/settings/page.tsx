"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { MODEL_SUGGESTIONS } from "@/lib/utils";
import type { UserSettings } from "@/lib/types";

const defaultState: UserSettings = {
  userId: "demo-user",
  provider: "openrouter",
  model: MODEL_SUGGESTIONS.simple,
  apiKeys: {},
  showIntermediateSteps: true,
  theme: "dark",
  updatedAt: new Date(0).toISOString(),
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(defaultState);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/settings");
      const data = (await response.json()) as { settings?: UserSettings };
      if (data.settings) setSettings(data.settings);
    })();
  }, []);

  const providerModels = useMemo(
    () => ({
      openrouter: [
        "google/gemma-3-27b-it:free",
        "deepseek/deepseek-r1:free",
        "qwen/qwen3-235b-a22b:free",
      ],
      groq: ["llama-3.1-8b-instant", "deepseek-r1-distill-llama-70b"],
      gemini: ["gemini-1.5-flash", "gemini-2.0-flash-exp"],
      ollama: ["qwen2.5:7b", "deepseek-r1:8b"],
    }),
    [],
  );

  const save = async () => {
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-5 p-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-100">
        <ArrowLeft className="h-4 w-4" /> Back to chat
      </Link>
      <h1 className="text-xl font-semibold">Settings</h1>
      <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
        <label className="space-y-1 text-sm">
          <span className="text-zinc-300">Provider</span>
          <select
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            value={settings.provider}
            onChange={(event) => {
              const provider = event.target.value as UserSettings["provider"];
              setSettings((previous) => ({
                ...previous,
                provider,
                model: providerModels[provider][0],
              }));
            }}
          >
            <option value="openrouter">OpenRouter (free models)</option>
            <option value="groq">Groq</option>
            <option value="gemini">Gemini</option>
            <option value="ollama">Ollama (local)</option>
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="text-zinc-300">Model</span>
          <select
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            value={settings.model}
            onChange={(event) => setSettings((previous) => ({ ...previous, model: event.target.value }))}
          >
            {providerModels[settings.provider].map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(["openrouter", "groq", "gemini", "tavily"] as const).map((key) => (
            <label key={key} className="space-y-1 text-sm">
              <span className="text-zinc-300">{key.toUpperCase()} API key</span>
              <Input
                type="password"
                value={settings.apiKeys[key] ?? ""}
                onChange={(event) =>
                  setSettings((previous) => ({
                    ...previous,
                    apiKeys: { ...previous.apiKeys, [key]: event.target.value },
                  }))
                }
                placeholder={`sk-... (${key})`}
              />
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between rounded border border-zinc-800 p-3">
          <div>
            <p className="text-sm">Show intermediate agent steps</p>
            <p className="text-xs text-zinc-400">Toggle tool/status trace visibility.</p>
          </div>
          <Switch
            checked={settings.showIntermediateSteps}
            onCheckedChange={(checked) =>
              setSettings((previous) => ({ ...previous, showIntermediateSteps: checked }))
            }
          />
        </div>

        <div className="rounded border border-zinc-800 p-3 text-xs text-zinc-400">
          Model routing suggestions: simple → Gemma, reasoning → DeepSeek R1, coding → Qwen.
        </div>

        <Button variant="primary" onClick={() => void save()}>
          {saved ? "Saved" : "Save settings"}
        </Button>
      </section>
    </main>
  );
}
