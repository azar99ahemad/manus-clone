import type { Tool } from "@/lib/tools/base";
import { CalculatorTool } from "@/lib/tools/tools/calculator";
import { CodeExecutorTool } from "@/lib/tools/tools/code-executor";
import { CsvReaderTool } from "@/lib/tools/tools/csv-reader";
import { ImageAnalysisTool } from "@/lib/tools/tools/image-analysis";
import { MemoryTool } from "@/lib/tools/tools/memory";
import { PdfReaderTool } from "@/lib/tools/tools/pdf-reader";
import { PythonRunnerTool } from "@/lib/tools/tools/python-runner";
import { TextFileReaderTool } from "@/lib/tools/tools/text-file-reader";
import { UrlReaderTool } from "@/lib/tools/tools/url-reader";
import { WeatherTool } from "@/lib/tools/tools/weather";
import { WebSearchTool } from "@/lib/tools/tools/web-search";
import { WebScreenshotTool } from "@/lib/tools/tools/web-screenshot";

type ToolFactory = () => Tool;

const autoRegisteredTools: ToolFactory[] = [
  () => new WebSearchTool(),
  () => new UrlReaderTool(),
  () => new CalculatorTool(),
  () => new WeatherTool(),
  () => new ImageAnalysisTool(),
  () => new PdfReaderTool(),
  () => new CsvReaderTool(),
  () => new TextFileReaderTool(),
  () => new WebScreenshotTool(),
  () => new CodeExecutorTool(),
  () => new PythonRunnerTool(),
  () => new MemoryTool(),
];

const toolMap = new Map<string, Tool>();

autoRegisteredTools.forEach((build) => {
  const tool = build();
  toolMap.set(tool.name, tool);
});

export function getAllTools() {
  return [...toolMap.values()];
}

export function getTool(name: string) {
  return toolMap.get(name);
}
