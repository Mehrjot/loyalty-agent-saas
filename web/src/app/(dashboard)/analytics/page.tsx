"use client";

import { useMemo, useState } from "react";
import {
  Send,
  MailOpen,
  MousePointerClick,
  BadgeCheck,
  BarChart3,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { SectionCard } from "@/components/shared/section-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatRow } from "@/components/shared/stat-row";
import { HBarChart, DonutChart, TrendArea } from "@/components/charts/charts";
import { EngagementFunnel } from "@/components/charts/engagement-funnel";
import { api } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { formatNumber, formatPercent } from "@/lib/format";
import { segmentLabel, segmentMeta } from "@/lib/segments";
import type { Campaign } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  draft: "hsl(var(--muted-foreground))",
  active: "hsl(var(--chart-3))",
  paused: "hsl(var(--chart-2))",
  completed: "hsl(var(--chart-1))",
};

function rate(n: number, d: number) {
  return d === 0 ? 0 : Math.round((n / d) * 1000) / 10;
}

function buildTrend(campaigns: Campaign[]) {
  // Group campaigns into the last 6 weeks by created date.
  const weeks: { label: string; value: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now);
    start.setDate(now.getDate() - i * 7 - 6);
    const end = new Date(now);
    end.setDate(now.getDate() - i * 7);
    const count = campaigns.filter((c) => {
      const t = new Date(c.createdAt).getTime();
      return t >= start.setHours(0, 0, 0, 0) && t <= end.setHours(23, 59, 59, 999);
    }).length;
    weeks.push({
      label: end.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      value: count,
    });
  }
  return weeks;
}

export default function AnalyticsPage() {
  const overview = useApi(() => api.overview());
  const campaigns = useApi(() => api.listCampaigns());

  const [drill, setDrill] = useState<string>("");
  const drillAnalytics = useApi(
    () => (drill ? api.getAnalytics(drill) : Promise.resolve(null as never)),
    [drill]
  );

  const funnel = overview.data?.funnel;
  const rates = funnel
    ? {
        open: rate(funnel.opened, funnel.sent),
        click: rate(funnel.clicked, funnel.opened),
        redeem: rate(funnel.redeemed, funnel.clicked),
      }
    : { open: 0, click: 0, redeem: 0 };

  const segmentBars = overview.data
    ? Object.entries(overview.data.segmentSizes).map(([name, value]) => ({
        label: segmentLabel(name),
        value,
        color: segmentMeta(name).chart,
      }))
    : [];

  const statusDonut = overview.data
    ? Object.entries(overview.data.campaignsByStatus)
        .filter(([, v]) => v > 0)
        .map(([status, value]) => ({
          label: status[0].toUpperCase() + status.slice(1),
          value,
          color: STATUS_COLORS[status] ?? "hsl(var(--chart-1))",
        }))
    : [];

  const trend = useMemo(
    () => (campaigns.data ? buildTrend(campaigns.data) : []),
    [campaigns.data]
  );

  if (overview.error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Analytics" description="Performance analytics" />
        <ErrorState message={overview.error} onRetry={overview.refetch} />
      </div>
    );
  }

  const loading = overview.loading;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Engagement, conversion, and segment performance across every campaign."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Messages sent"
          value={formatNumber(funnel?.sent)}
          icon={Send}
          tone="primary"
          loading={loading}
        />
        <KpiCard
          label="Open rate"
          value={formatPercent(rates.open)}
          icon={MailOpen}
          tone="sky"
          hint={`${formatNumber(funnel?.opened)} opened`}
          loading={loading}
        />
        <KpiCard
          label="Click rate"
          value={formatPercent(rates.click)}
          icon={MousePointerClick}
          tone="accent"
          hint={`${formatNumber(funnel?.clicked)} clicked`}
          loading={loading}
        />
        <KpiCard
          label="Redeem rate"
          value={formatPercent(rates.redeem)}
          icon={BadgeCheck}
          tone="emerald"
          hint={`${formatNumber(funnel?.redeemed)} redeemed`}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Campaign creation trend"
          description="Campaigns generated over the last 6 weeks"
          className="lg:col-span-2"
        >
          {campaigns.loading ? (
            <Skeleton className="h-[260px] w-full" />
          ) : (
            <TrendArea data={trend} />
          )}
        </SectionCard>

        <SectionCard title="Campaigns by status" description="Lifecycle mix">
          {loading ? (
            <Skeleton className="h-[260px] w-full" />
          ) : statusDonut.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No campaigns"
              description="Create campaigns to see the status mix."
            />
          ) : (
            <DonutChart data={statusDonut} />
          )}
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          title="Segment performance"
          description="Audience size by segment"
        >
          {loading ? (
            <Skeleton className="h-[280px] w-full" />
          ) : (
            <HBarChart data={segmentBars} />
          )}
        </SectionCard>

        <SectionCard
          title="Campaign deep-dive"
          description="Inspect a single campaign's funnel"
          action={
            <div className="w-44">
              <Select value={drill} onValueChange={setDrill}>
                <SelectTrigger>
                  <SelectValue placeholder="Pick campaign" />
                </SelectTrigger>
                <SelectContent>
                  {campaigns.data?.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.brand}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          }
        >
          {!drill ? (
            <EmptyState
              icon={BarChart3}
              title="Select a campaign"
              description="Choose a campaign to break down its engagement funnel and conversion rates."
            />
          ) : drillAnalytics.loading ? (
            <Skeleton className="h-48 w-full" />
          ) : drillAnalytics.error ? (
            <ErrorState message={drillAnalytics.error} onRetry={drillAnalytics.refetch} />
          ) : drillAnalytics.data ? (
            <div className="space-y-4">
              <EngagementFunnel funnel={drillAnalytics.data.funnel} />
              <div>
                <StatRow
                  label="Open rate"
                  value={formatPercent(drillAnalytics.data.rates.openRate)}
                />
                <StatRow
                  label="Click rate"
                  value={formatPercent(drillAnalytics.data.rates.clickRate)}
                />
                <StatRow
                  label="Redeem rate"
                  value={formatPercent(drillAnalytics.data.rates.redeemRate)}
                />
              </div>
            </div>
          ) : null}
        </SectionCard>
      </div>
    </div>
  );
}
