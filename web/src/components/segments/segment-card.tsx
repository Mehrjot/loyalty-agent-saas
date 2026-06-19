"use client";

import { Users, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";
import { segmentMeta } from "@/lib/segments";

interface SegmentCardProps {
  name: string;
  size: number;
  total: number;
  selected?: boolean;
  custom?: boolean;
  onClick?: () => void;
}

export function SegmentCard({
  name,
  size,
  total,
  selected,
  custom,
  onClick,
}: SegmentCardProps) {
  const meta = segmentMeta(name);
  const share = total > 0 ? Math.round((size / total) * 100) : 0;

  return (
    <Card
      onClick={onClick}
      className={cn(
        "cursor-pointer p-5 transition-all hover:shadow-md",
        selected && "ring-2 ring-primary ring-offset-2"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ background: meta.chart }}
          />
          <h3 className="font-semibold text-foreground">{meta.label}</h3>
        </div>
        {custom ? (
          <Badge variant="warning">Preview</Badge>
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground">
            {formatNumber(size)}
          </p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" /> {share}% of base
          </p>
        </div>
        <Badge variant="secondary" className="font-mono text-[11px]">
          {meta.rule}
        </Badge>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${share}%`, background: meta.chart }}
        />
      </div>
    </Card>
  );
}
