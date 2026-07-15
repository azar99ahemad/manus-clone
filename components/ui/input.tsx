import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm outline-none ring-blue-500 placeholder:text-zinc-500 focus:ring-2 dark:border-zinc-800",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
