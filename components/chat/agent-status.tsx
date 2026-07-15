import { Badge } from "@/components/ui/badge";

const labels: Record<string, string> = {
  thinking: "Thinking",
  searching: "Searching",
  reading_website: "Reading Website",
  writing: "Writing",
  finished: "Finished",
  error: "Error",
  idle: "Idle",
};

export function AgentStatus({ status }: { status: string }) {
  return <Badge>{labels[status] ?? status}</Badge>;
}
