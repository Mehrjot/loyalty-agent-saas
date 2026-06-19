"use client";

import Link from "next/link";
import { Sparkles, Quote, ArrowRight, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { segmentLabel, channelLabel, segmentMeta } from "@/lib/segments";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/types";

export function CampaignPreview({ campaign }: { campaign: Campaign }) {
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="default">
              <Sparkles className="mr-1 h-3 w-3" />
              AI generated
            </Badge>
            <StatusBadge status={campaign.status} />
          </div>
          <h3 className="mt-2 text-lg font-semibold text-foreground">
            {campaign.brand}
          </h3>
          <p className="text-sm text-muted-foreground">{campaign.goal}</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-secondary/40 p-4">
        <Quote className="h-4 w-4 text-primary" />
        <p className="mt-2 text-sm leading-relaxed text-foreground">
          {campaign.copy}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Recommended segments
          </p>
          <div className="flex flex-wrap gap-1.5">
            {campaign.recommendedSegments.length ? (
              campaign.recommendedSegments.map((s) => (
                <span
                  key={s}
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                    segmentMeta(s).badge
                  )}
                >
                  {segmentLabel(s)}
                </span>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">—</span>
            )}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Channels
          </p>
          <div className="flex flex-wrap gap-1.5">
            {campaign.channels.map((c) => (
              <Badge key={c} variant="outline">
                {channelLabel(c)}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild className="flex-1">
          <Link href={`/offers?campaign=${campaign._id}`}>
            <Gift className="h-4 w-4" />
            Generate offers
          </Link>
        </Button>
        <Button asChild variant="outline" className="flex-1">
          <Link href={`/campaigns/${campaign._id}`}>
            View details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
