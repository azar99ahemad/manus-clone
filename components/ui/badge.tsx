import { cn } from "@/lib/utils";

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("rounded-full bg-zinc-800/80 px-2 py-1 text-xs text-zinc-100", className)}>
      {children}
    </span>
  );
}
