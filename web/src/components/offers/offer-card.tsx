"use client";

import { Tag, Clock, Percent } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { segmentLabel, segmentMeta } from "@/lib/segments";
import type { Offer } from "@/lib/types";

export function OfferCard({ offer }: { offer: Offer }) {
  const meta = segmentMeta(offer.segment);
  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
            meta.badge
          )}
        >
          {segmentLabel(offer.segment)}
        </span>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Tag className="h-4 w-4" />
        </div>
      </div>

      <h3 className="mt-3 font-semibold text-foreground">{offer.title}</h3>
      <p className="mt-1 flex-1 text-sm text-muted-foreground">
        {offer.description}
      </p>

      <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-sm">
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          <Percent className="h-4 w-4 text-emerald-600" />
          {offer.discountPercent}% off
        </span>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-4 w-4" />
          {offer.validDays} days valid
        </span>
      </div>
    </Card>
  );
}
