"use client";

import Link from "next/link";
import {
  Users,
  Layers,
  Sparkles,
  Gift,
  ArrowRight,
  Activity,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { SectionCard } from "@/components/shared/section-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { HBarChart, DonutChart } from "@/components/charts/charts";
import { EngagementFunnel } from "@/components/charts/engagement-funnel";
import { api } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { formatNumber, formatRelative } from "@/lib/format";
import { segmentLabel, segmentMeta, channelLabel } from "@/lib/segments";

const STATUS_COLORS: Record<string, string> = {
  draft: "hsl(var(--muted-foreground))",
  active: "hsl(var(--chart-3))",
  paused: "hsl(var(--chart-2))",
  completed: "hsl(var(--chart-1))",
};

export default function DashboardPage() {
  const { data, error, loading, refetch } = useApi(() => api.overview());

  const activeSegments = data
    ? Object.values(data.segmentSizes).filter((n) => n > 0).length
    : 0;

  const segmentBars = data
    ? Object.entries(data.segmentSizes).map(([name, value]) => ({
        label: segmentLabel(name),
        value,
        color: segmentMeta(name).chart,
      }))
    : [];

  const statusDonut = data
    ? Object.entries(data.campaignsByStatus)
        .filter(([, v]) => v > 0)
        .map(([status, value]) => ({
          label: status[0].toUpperCase() + status.slice(1),
          value,
          color: STATUS_COLORS[status] ?? "hsl(var(--chart-1))",
        }))
    : [];

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Executive overview" />
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A live snapshot of your loyalty program across customers, campaigns, and engagement."
      >
        <Button asChild>
          <Link href="/campaigns">
            <Sparkles className="h-4 w-4" />
            New campaign
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total customers"
          value={formatNumber(data?.totals.customers)}
          icon={Users}
          tone="primary"
          hint="In customer database"
          loading={loading}
        />
        <KpiCard
          label="Active segments"
          value={loading ? "—" : `${activeSegments} / 5`}
          icon={Layers}
          tone="sky"
          hint="Segments with customers"
          loading={loading}
        />
        <KpiCard
          label="Campaigns generated"
          value={formatNumber(data?.totals.campaigns)}
          icon={Sparkles}
          tone="accent"
          hint={`${data?.totals.activeCampaigns ?? 0} active`}
          loading={loading}
        />
        <KpiCard
          label="AI recommendations"
          value={formatNumber(data?.totals.offers)}
          icon={Gift}
          tone="emerald"
          hint="Personalized offers"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Customers by segment"
          description="Distribution across rule-based segments"
          className="lg:col-span-2"
        >
          {loading ? (
            <Skeleton className="h-[280px] w-full" />
          ) : segmentBars.every((b) => b.value === 0) ? (
            <EmptyState
              icon={Users}
              title="No customers yet"
              description="Seed the backend database to populate segments."
            />
          ) : (
            <HBarChart data={segmentBars} />
          )}
        </SectionCard>

        <SectionCard
          title="Campaigns by status"
          description="Lifecycle breakdown"
        >
          {loading ? (
            <Skeleton className="h-[260px] w-full" />
          ) : statusDonut.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No campaigns"
              description="Generate your first campaign to see status."
            />
          ) : (
            <DonutChart data={statusDonut} />
          )}
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Engagement funnel"
          description="All-campaign totals from sent to redeemed"
        >
          {loading ? (
            <Skeleton className="h-[220px] w-full" />
          ) : (
            <EngagementFunnel funnel={data!.funnel} />
          )}
        </SectionCard>

        <SectionCard
          title="Recent campaign activity"
          description="Latest campaigns created"
          className="lg:col-span-2"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/campaigns">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
          bodyClassName="px-0 pb-0"
        >
          {loading ? (
            <div className="space-y-2 px-6 pb-6">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !data?.recentCampaigns.length ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={Activity}
                title="No activity yet"
                description="Create a campaign to start tracking activity here."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Brand & goal</TableHead>
                  <TableHead>Channels</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentCampaigns.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell>
                      <Link
                        href={`/campaigns/${c._id}`}
                        className="block max-w-xs"
                      >
                        <p className="font-medium text-foreground">{c.brand}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {c.goal}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {c.channels.slice(0, 2).map((ch) => (
                          <Badge key={ch} variant="outline">
                            {channelLabel(ch)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {formatRelative(c.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
