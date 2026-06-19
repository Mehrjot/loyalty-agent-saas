import { Badge } from "@/components/ui/badge";
import type { CampaignStatus } from "@/lib/types";

const MAP: Record<
  CampaignStatus,
  { label: string; variant: "default" | "success" | "warning" | "secondary" }
> = {
  draft: { label: "Draft", variant: "secondary" },
  active: { label: "Active", variant: "success" },
  paused: { label: "Paused", variant: "warning" },
  completed: { label: "Completed", variant: "default" },
};

export function StatusBadge({ status }: { status: CampaignStatus }) {
  const cfg = MAP[status] ?? MAP.draft;
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
