import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const MODEL_SUGGESTIONS: Record<string, string> = {
  simple: "google/gemma-3-27b-it:free",
  reasoning: "deepseek/deepseek-r1:free",
  coding: "qwen/qwen3-235b-a22b:free",
};

export function safeJsonParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function toTitleFromPrompt(prompt: string) {
  return prompt.slice(0, 48).trim() || "New conversation";
}
