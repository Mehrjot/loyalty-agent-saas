"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Gift,
  Sparkles,
  Loader2,
  Users,
  Percent,
  TrendingUp,
  Target,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { SectionCard } from "@/components/shared/section-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OfferCard } from "@/components/offers/offer-card";
import {
  estimateImpact,
  OfferImpactRow,
  AOV,
} from "@/components/offers/offer-impact";
import { api } from "@/lib/api";
import { useApi, useMutation } from "@/lib/hooks";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";

function OffersContent() {
  const params = useSearchParams();
  const campaigns = useApi(() => api.listCampaigns());
  const segments = useApi(() => api.getSegments());

  const [selectedId, setSelectedId] = useState<string>("");

  // Preselect from ?campaign=... or default to the most recent campaign.
  useEffect(() => {
    const fromQuery = params.get("campaign");
    if (fromQuery) {
      setSelectedId(fromQuery);
    } else if (!selectedId && campaigns.data?.length) {
      setSelectedId(campaigns.data[0]._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, campaigns.data]);

  const offers = useApi(
    () => (selectedId ? api.listOffers(selectedId) : Promise.resolve([])),
    [selectedId]
  );
  const recommend = useMutation(() => api.recommendOffers(selectedId));

  const selectedCampaign = campaigns.data?.find((c) => c._id === selectedId);
  const sizes = segments.data?.sizes ?? {};

  async function handleRecommend() {
    if (!selectedId) return;
    const res = await recommend.mutate(undefined);
    if (res) {
      toast.success(`${res.offers.length} personalized offers generated`);
      offers.refetch();
    }
  }

  const offerList = offers.data ?? [];
  const impacts = offerList.map((o) => estimateImpact(o, sizes[o.segment] ?? 0));
  const totalReach = impacts.reduce((s, i) => s + i.reach, 0);
  const totalRedemptions = impacts.reduce((s, i) => s + i.estRedemptions, 0);
  const totalRevenue = impacts.reduce((s, i) => s + i.estRevenue, 0);
  const avgDiscount = offerList.length
    ? Math.round(
        offerList.reduce((s, o) => s + o.discountPercent, 0) / offerList.length
      )
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offer recommendation center"
        description="AI-personalized offers per segment, with projected business impact before you launch."
      >
        <div className="w-full sm:w-64">
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a campaign" />
            </SelectTrigger>
            <SelectContent>
              {campaigns.data?.map((c) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.brand} — {c.goal.slice(0, 28)}
                  {c.goal.length > 28 ? "…" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {campaigns.error ? (
        <ErrorState message={campaigns.error} onRetry={campaigns.refetch} />
      ) : campaigns.loading ? (
        <Skeleton className="h-40 w-full" />
      ) : !campaigns.data?.length ? (
        <EmptyState
          icon={Sparkles}
          title="No campaigns to recommend for"
          description="Generate a campaign first — offers are tailored to a campaign's target segments."
        />
      ) : !selectedId ? (
        <EmptyState
          icon={Gift}
          title="Select a campaign"
          description="Choose a campaign above to view or generate its personalized offers."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total reach"
              value={formatNumber(totalReach)}
              icon={Users}
              tone="primary"
              hint="Across targeted segments"
              loading={offers.loading || segments.loading}
            />
            <KpiCard
              label="Avg. discount"
              value={formatPercent(avgDiscount, 0)}
              icon={Percent}
              tone="accent"
              loading={offers.loading}
            />
            <KpiCard
              label="Est. redemptions"
              value={formatNumber(totalRedemptions)}
              icon={Target}
              tone="sky"
              hint="Projected"
              loading={offers.loading || segments.loading}
            />
            <KpiCard
              label="Est. revenue"
              value={formatCurrency(totalRevenue)}
              icon={TrendingUp}
              tone="emerald"
              hint="Projected uplift"
              loading={offers.loading || segments.loading}
            />
          </div>

          <SectionCard
            title="Recommended offers"
            description={
              selectedCampaign
                ? `Tailored for ${selectedCampaign.brand}`
                : "Per-segment offers"
            }
            action={
              <Button
                onClick={handleRecommend}
                disabled={recommend.loading}
                size="sm"
              >
                {recommend.loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {offerList.length ? "Regenerate" : "Generate offers"}
              </Button>
            }
          >
            {offers.loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-56 w-full" />
                ))}
              </div>
            ) : recommend.error ? (
              <ErrorState message={recommend.error} />
            ) : !offerList.length ? (
              <EmptyState
                icon={Gift}
                title="No offers generated yet"
                description="Generate AI offers tailored to each segment this campaign targets."
                action={
                  <Button onClick={handleRecommend} disabled={recommend.loading}>
                    <Sparkles className="h-4 w-4" />
                    Generate offers
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {offerList.map((o, i) => (
                  <div key={o._id} className="flex flex-col gap-3">
                    <OfferCard offer={o} />
                    <Card className="p-4">
                      <OfferImpactRow impact={impacts[i]} />
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <p className="text-xs text-muted-foreground">
            Projections assume an average order value of {formatCurrency(AOV)} and
            a baseline redemption rate adjusted for discount depth. Tune the model
            in <code className="rounded bg-secondary px-1">offer-impact.tsx</code>.
          </p>
        </>
      )}
    </div>
  );
}

export default function OffersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <OffersContent />
    </Suspense>
  );
}
