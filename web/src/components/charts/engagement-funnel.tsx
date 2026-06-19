import { cn } from "@/lib/utils";
import type { EventType } from "@/lib/types";

const STAGES: { key: EventType; label: string; color: string }[] = [
  { key: "sent", label: "Sent", color: "hsl(var(--chart-1))" },
  { key: "opened", label: "Opened", color: "hsl(var(--chart-5))" },
  { key: "clicked", label: "Clicked", color: "hsl(var(--chart-3))" },
  { key: "redeemed", label: "Redeemed", color: "hsl(var(--chart-2))" },
];

export function EngagementFunnel({
  funnel,
  className,
}: {
  funnel: Record<EventType, number>;
  className?: string;
}) {
  const max = Math.max(funnel.sent, 1);

  return (
    <div className={cn("space-y-3", className)}>
      {STAGES.map((stage, i) => {
        const value = funnel[stage.key] ?? 0;
        const widthPct = Math.max((value / max) * 100, value > 0 ? 6 : 0);
        const prev = i === 0 ? value : funnel[STAGES[i - 1].key] ?? 0;
        const stepRate = prev > 0 ? Math.round((value / prev) * 100) : 0;

        return (
          <div key={stage.key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">{stage.label}</span>
              <span className="tabular-nums text-muted-foreground">
                {value.toLocaleString()}
                {i > 0 && (
                  <span className="ml-2 text-xs text-muted-foreground/80">
                    {stepRate}% of prev
                  </span>
                )}
              </span>
            </div>
            <div className="h-9 w-full overflow-hidden rounded-lg bg-secondary">
              <div
                className="flex h-full items-center rounded-lg transition-[width] duration-500"
                style={{ width: `${widthPct}%`, background: stage.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
