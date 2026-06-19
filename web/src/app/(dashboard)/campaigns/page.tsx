"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Sparkles, History, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignGeneratorForm } from "@/components/campaigns/campaign-generator-form";
import { CampaignPreview } from "@/components/campaigns/campaign-preview";
import { CampaignTable } from "@/components/campaigns/campaign-table";
import { api } from "@/lib/api";
import { useApi, useMutation } from "@/lib/hooks";
import type { Campaign } from "@/lib/types";

export default function CampaignsPage() {
  const list = useApi(() => api.listCampaigns());
  const { mutate, loading, error } = useMutation(api.createCampaign);
  const [latest, setLatest] = useState<Campaign | null>(null);

  function handleGenerated(c: Campaign) {
    setLatest(c);
    toast.success("Campaign generated", {
      description: `${c.brand} · ${c.recommendedSegments.length} segments targeted`,
    });
    list.refetch();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI campaign generator"
        description="Turn a plain-language goal into ready-to-run campaign copy, target segments, and channels."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wand2 className="h-4 w-4 text-primary" />
              Campaign brief
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CampaignGeneratorForm
              generate={mutate}
              loading={loading}
              error={error}
              onGenerated={handleGenerated}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              Campaign preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : latest ? (
              <CampaignPreview campaign={latest} />
            ) : (
              <EmptyState
                icon={Sparkles}
                title="Your campaign appears here"
                description="Fill in a brand and goal, then generate to see AI-written copy, recommended segments, and channels."
              />
            )}
          </CardContent>
        </Card>
      </div>

      <SectionCard
        title="Campaign history"
        description="Every campaign you've generated"
        action={
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <History className="h-4 w-4" />
            {list.data?.length ?? 0} total
          </span>
        }
        bodyClassName="px-0 pb-0"
      >
        {list.loading ? (
          <div className="space-y-2 px-6 pb-6">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : list.error ? (
          <div className="px-6 pb-6">
            <ErrorState message={list.error} onRetry={list.refetch} />
          </div>
        ) : !list.data?.length ? (
          <div className="px-6 pb-6">
            <EmptyState
              icon={History}
              title="No campaigns yet"
              description="Generate your first campaign above to start building history."
            />
          </div>
        ) : (
          <CampaignTable campaigns={list.data} />
        )}
      </SectionCard>
    </div>
  );
}
