"use client";

import { TrendingUp, Users, ShoppingCart } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { Offer } from "@/lib/types";

// Projection assumptions — surfaced in the UI so they read as estimates,
// not promises. Tunable in one place.
export const AOV = 850; // assumed average order value (₹)
const BASE_REDEMPTION_RATE = 0.12;

export interface OfferImpact {
  reach: number;
  estRedemptions: number;
  estRevenue: number;
}

export function estimateImpact(offer: Offer, reach: number): OfferImpact {
  // Higher discounts nudge redemption rate up slightly.
  const rate = BASE_REDEMPTION_RATE + offer.discountPercent / 400;
  const estRedemptions = Math.round(reach * rate);
  const estRevenue = Math.round(
    estRedemptions * AOV * (1 - offer.discountPercent / 100)
  );
  return { reach, estRedemptions, estRevenue };
}

export function OfferImpactRow({ impact }: { impact: OfferImpact }) {
  return (
    <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
      <Metric
        icon={<Users className="h-3.5 w-3.5" />}
        label="Reach"
        value={formatNumber(impact.reach)}
      />
      <Metric
        icon={<ShoppingCart className="h-3.5 w-3.5" />}
        label="Est. redeems"
        value={formatNumber(impact.estRedemptions)}
      />
      <Metric
        icon={<TrendingUp className="h-3.5 w-3.5" />}
        label="Est. revenue"
        value={formatCurrency(impact.estRevenue)}
      />
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-center gap-1 text-muted-foreground">
        {icon}
        <span className="text-[11px]">{label}</span>
      </div>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}
