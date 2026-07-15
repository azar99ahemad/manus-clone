import { z } from "zod";
import type { Tool } from "@/lib/tools/base";

const schema = z.object({ location: z.string().min(2) });

export class WeatherTool implements Tool<z.infer<typeof schema>> {
  name = "weather";
  description = "Gets weather forecast from wttr.in.";
  inputSchema = schema;

  async execute(input: z.infer<typeof schema>) {
    const url = `https://wttr.in/${encodeURIComponent(input.location)}?format=j1`;
    const response = await fetch(url);

    if (!response.ok) {
      return { ok: false, output: `Weather API failed (${response.status}).` };
    }

    const json = (await response.json()) as {
      current_condition?: Array<{ temp_C?: string; weatherDesc?: Array<{ value?: string }> }>;
    };
    const current = json.current_condition?.[0];
    return {
      ok: true,
      output: `${input.location}: ${current?.temp_C ?? "?"}°C, ${current?.weatherDesc?.[0]?.value ?? "unknown"}`,
    };
  }
}
