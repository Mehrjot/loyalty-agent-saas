"use client";

import { use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Quote,
  Gift,
  Sparkles,
  Loader2,
  BarChart3,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { KpiCard } from "@/components/shared/kpi-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CampaignStatusControl } from "@/components/campaigns/campaign-status-control";
import { OfferCard } from "@/components/offers/offer-card";
import { EngagementFunnel } from "@/components/charts/engagement-funnel";
import { api } from "@/lib/api";
import { useApi, useMutation } from "@/lib/hooks";
import { formatPercent } from "@/lib/format";
import { segmentLabel, channelLabel, segmentMeta } from "@/lib/segments";
import { cn } from "@/lib/utils";
import type { EventType } from "@/lib/types";

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const campaign = useApi(() => api.getCampaign(id), [id]);
  const offers = useApi(() => api.listOffers(id), [id]);
  const analytics = useApi(() => api.getAnalytics(id), [id]);

  const recommend = useMutation(() => api.recommendOffers(id));
  const simulate = useMutation((evt: EventType) =>
    api.recordEngagement(id, {
      customerId: Math.floor(Math.random() * 10) + 1,
      eventType: evt,
    })
  );

  async function handleRecommend() {
    const res = await recommend.mutate(undefined);
    if (res) {
      toast.success(`${res.offers.length} offers generated`);
      offers.refetch();
    }
  }

  async function handleSimulate() {
    const events: EventType[] = ["sent", "opened", "clicked", "redeemed"];
    for (const evt of events) {
      await simulate.mutate(evt);
    }
    toast.success("Sample engagement recorded");
    analytics.refetch();
  }

  if (campaign.error) {
    return (
      <div className="space-y-6">
        <BackLink />
        <ErrorState message={campaign.error} onRetry={campaign.refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackLink />

      {campaign.loading || !campaign.data ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <PageHeader title={campaign.data.brand} description={campaign.data.goal}>
          <CampaignStatusControl
            campaignId={id}
            status={campaign.data.status}
            onChange={() => campaign.refetch()}
          />
        </PageHeader>
      )}

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="offers">Offers</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          {campaign.loading || !campaign.data ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <SectionCard
                title="Generated copy"
                description="AI-written marketing message"
                className="lg:col-span-2"
              >
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <Quote className="h-4 w-4 text-primary" />
                  <p className="mt-2 leading-relaxed text-foreground">
                    {campaign.data.copy}
                  </p>
                </div>
              </SectionCard>
              <SectionCard title="Targeting" description="Segments & channels">
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Segments
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {campaign.data.recommendedSegments.map((s) => (
                        <span
                          key={s}
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                            segmentMeta(s).badge
                          )}
                        >
                          {segmentLabel(s)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Channels
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {campaign.data.channels.map((c) => (
                        <Badge key={c} variant="outline">
                          {channelLabel(c)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </SectionCard>
            </div>
          )}
        </TabsContent>

        {/* Offers */}
        <TabsContent value="offers">
          <SectionCard
            title="Personalized offers"
            description="One AI-generated offer per recommended segment"
            action={
              <Button onClick={handleRecommend} disabled={recommend.loading} size="sm">
                {recommend.loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {offers.data?.length ? "Regenerate" : "Generate offers"}
              </Button>
            }
          >
            {offers.loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-44 w-full" />
                ))}
              </div>
            ) : recommend.error ? (
              <ErrorState message={recommend.error} />
            ) : !offers.data?.length ? (
              <EmptyState
                icon={Gift}
                title="No offers yet"
                description="Generate personalized offers for each segment this campaign targets."
                action={
                  <Button onClick={handleRecommend} disabled={recommend.loading}>
                    <Sparkles className="h-4 w-4" />
                    Generate offers
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {offers.data.map((o) => (
                  <OfferCard key={o._id} offer={o} />
                ))}
              </div>
            )}
          </SectionCard>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <KpiCard
                label="Open rate"
                value={formatPercent(analytics.data?.rates.openRate)}
                icon={BarChart3}
                tone="primary"
                loading={analytics.loading}
              />
              <KpiCard
                label="Click rate"
                value={formatPercent(analytics.data?.rates.clickRate)}
                icon={BarChart3}
                tone="sky"
                loading={analytics.loading}
              />
              <KpiCard
                label="Redeem rate"
                value={formatPercent(analytics.data?.rates.redeemRate)}
                icon={BarChart3}
                tone="emerald"
                loading={analytics.loading}
              />
            </div>
            <SectionCard
              title="Engagement funnel"
              description="From delivery to redemption"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSimulate}
                  disabled={simulate.loading}
                >
                  {simulate.loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4" />
                  )}
                  Simulate engagement
                </Button>
              }
            >
              {analytics.loading ? (
                <Skeleton className="h-48 w-full" />
              ) : analytics.error ? (
                <ErrorState message={analytics.error} onRetry={analytics.refetch} />
              ) : analytics.data && analytics.data.funnel.sent > 0 ? (
                <EngagementFunnel funnel={analytics.data.funnel} />
              ) : (
                <EmptyState
                  icon={Zap}
                  title="No engagement data"
                  description="Record engagement events for this campaign to see the funnel. Use 'Simulate engagement' to add sample data."
                />
              )}
            </SectionCard>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/campaigns"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to campaigns
    </Link>
  );
}
