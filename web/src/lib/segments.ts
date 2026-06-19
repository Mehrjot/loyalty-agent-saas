// Human-friendly metadata for the backend's machine segment names and
// channels. The backend stays the source of truth for sizes/rules; this
// layer just makes the UI legible and consistently colored.

import type { SegmentName } from "./types";

export interface SegmentMeta {
  name: SegmentName;
  label: string;
  description: string;
  rule: string;
  /** Tailwind classes for a soft badge/swatch. */
  badge: string;
  /** Hex-ish CSS var index for charts. */
  chart: string;
}

export const SEGMENT_META: Record<string, SegmentMeta> = {
  high_value: {
    name: "high_value",
    label: "High value",
    description: "Top spenders driving the majority of revenue.",
    rule: "Total spend ≥ ₹1,000",
    badge: "bg-violet-50 text-violet-700 ring-violet-600/20",
    chart: "hsl(var(--chart-1))",
  },
  frequent_buyers: {
    name: "frequent_buyers",
    label: "Frequent buyers",
    description: "Loyal customers who purchase often.",
    rule: "Orders ≥ 10",
    badge: "bg-sky-50 text-sky-700 ring-sky-600/20",
    chart: "hsl(var(--chart-5))",
  },
  new_customers: {
    name: "new_customers",
    label: "New customers",
    description: "Recently acquired, still forming a habit.",
    rule: "Orders ≤ 1",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    chart: "hsl(var(--chart-3))",
  },
  at_risk: {
    name: "at_risk",
    label: "At risk",
    description: "Slipping away — no order in 2–4 months.",
    rule: "Last order 60–120 days ago",
    badge: "bg-amber-50 text-amber-700 ring-amber-600/20",
    chart: "hsl(var(--chart-2))",
  },
  dormant: {
    name: "dormant",
    label: "Dormant",
    description: "Lapsed customers needing reactivation.",
    rule: "Last order > 120 days ago",
    badge: "bg-rose-50 text-rose-700 ring-rose-600/20",
    chart: "hsl(var(--chart-4))",
  },
};

export const SEGMENT_ORDER: SegmentName[] = [
  "high_value",
  "frequent_buyers",
  "new_customers",
  "at_risk",
  "dormant",
];

export function segmentLabel(name: string): string {
  return SEGMENT_META[name]?.label ?? prettify(name);
}

export function segmentMeta(name: string): SegmentMeta {
  return (
    SEGMENT_META[name] ?? {
      name: name as SegmentName,
      label: prettify(name),
      description: "Custom segment.",
      rule: "—",
      badge: "bg-slate-100 text-slate-700 ring-slate-600/20",
      chart: "hsl(var(--chart-1))",
    }
  );
}

export const CHANNEL_META: Record<
  string,
  { label: string; badge: string }
> = {
  email: { label: "Email", badge: "bg-violet-50 text-violet-700 ring-violet-600/20" },
  sms: { label: "SMS", badge: "bg-sky-50 text-sky-700 ring-sky-600/20" },
  push: { label: "Push", badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
  whatsapp: {
    label: "WhatsApp",
    badge: "bg-teal-50 text-teal-700 ring-teal-600/20",
  },
};

export function channelLabel(name: string): string {
  return CHANNEL_META[name]?.label ?? prettify(name);
}

function prettify(s: string): string {
  return s
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];
