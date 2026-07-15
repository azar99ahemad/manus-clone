import { z, type ZodSchema } from "zod";
import type { ToolExecutionResult } from "@/lib/types";

export interface Tool<TInput = unknown> {
  name: string;
  description: string;
  inputSchema: ZodSchema<TInput>;
  execute(input: TInput): Promise<ToolExecutionResult>;
}

export const textSchema = z.object({ query: z.string().min(1) });
