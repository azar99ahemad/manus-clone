import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[88px] w-full rounded-md border border-zinc-200 bg-transparent px-3 py-2 text-sm outline-none ring-blue-500 placeholder:text-zinc-500 focus:ring-2 dark:border-zinc-800",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
