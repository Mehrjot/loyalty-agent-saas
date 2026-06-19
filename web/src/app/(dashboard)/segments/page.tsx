"use client";

import { useState } from "react";
import { Users, Layers, TrendingUp, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KpiCard } from "@/components/shared/kpi-card";
import { SectionCard } from "@/components/shared/section-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { SegmentCard } from "@/components/segments/segment-card";
import { SearchableCustomersTable } from "@/components/segments/searchable-customers-table";
import {
  SegmentBuilder,
  matchCustomer,
  type CustomSegment,
} from "@/components/segments/segment-builder";
import { api } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { formatNumber } from "@/lib/format";
import { segmentLabel } from "@/lib/segments";
import { SEGMENT_ORDER } from "@/lib/segments";

export default function SegmentsPage() {
  const segments = useApi(() => api.getSegments());
  const customers = useApi(() => api.listCustomers());

  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState<CustomSegment[]>([]);

  const detail = useApi(
    () =>
      selected
        ? api.getSegmentCustomers(selected)
        : Promise.resolve(null as never),
    [selected]
  );

  const total = customers.data?.count ?? 0;
  const sizes = segments.data?.sizes ?? {};
  const names = segments.data?.segments?.length
    ? [...segments.data.segments].sort(
        (a, b) => SEGMENT_ORDER.indexOf(a as never) - SEGMENT_ORDER.indexOf(b as never)
      )
    : SEGMENT_ORDER;

  const activeCount = Object.values(sizes).filter((n) => n > 0).length;
  const largest =
    Object.entries(sizes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const selectedCustom = custom.find((c) => c.id === selected);

  if (segments.error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Segments" description="Customer segmentation" />
        <ErrorState message={segments.error} onRetry={segments.refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer segments"
        description="Group customers by behavior to target the right audience with every campaign."
      >
        <SegmentBuilder
          customers={customers.data?.customers ?? []}
          onCreate={(seg) => {
            setCustom((prev) => [...prev, seg]);
            setSelected(seg.id);
          }}
        />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Total customers"
          value={formatNumber(total)}
          icon={Users}
          tone="primary"
          loading={customers.loading}
        />
        <KpiCard
          label="Active segments"
          value={segments.loading ? "—" : `${activeCount} / ${names.length}`}
          icon={Layers}
          tone="sky"
          loading={segments.loading}
        />
        <KpiCard
          label="Largest segment"
          value={segments.loading ? "—" : largest ? segmentLabel(largest) : "—"}
          icon={TrendingUp}
          tone="accent"
          loading={segments.loading}
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Rule-based segments
        </h2>
        {segments.loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-44 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {names.map((name) => (
              <SegmentCard
                key={name}
                name={name}
                size={sizes[name] ?? 0}
                total={total}
                selected={selected === name}
                onClick={() => setSelected(selected === name ? null : name)}
              />
            ))}
          </div>
        )}
      </div>

      {custom.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Custom audiences
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {custom.map((seg) => (
              <SegmentCard
                key={seg.id}
                name={seg.name}
                size={seg.count}
                total={total}
                custom
                selected={selected === seg.id}
                onClick={() =>
                  setSelected(selected === seg.id ? null : seg.id)
                }
              />
            ))}
          </div>
        </div>
      )}

      {selected && (
        <SectionCard
          title={
            selectedCustom
              ? `${selectedCustom.name} · audience`
              : `${segmentLabel(selected)} · customers`
          }
          description="Customers currently matching this segment"
          action={
            <Badge variant="secondary">
              {selectedCustom
                ? formatNumber(selectedCustom.count)
                : formatNumber(detail.data?.count ?? 0)}{" "}
              matched
            </Badge>
          }
          bodyClassName="px-0 pb-0"
        >
          {selectedCustom ? (
            <SearchableCustomersTable
              customers={(customers.data?.customers ?? []).filter((c) =>
                matchCustomer(c, selectedCustom)
              )}
            />
          ) : detail.loading ? (
            <div className="space-y-2 px-6 pb-6">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : detail.error ? (
            <div className="px-6 pb-6">
              <ErrorState message={detail.error} onRetry={detail.refetch} />
            </div>
          ) : !detail.data?.customers.length ? (
            <div className="px-6 pb-6">
              <EmptyState
                icon={Sparkles}
                title="No customers in this segment"
                description="Adjust your data or pick another segment to view its members."
              />
            </div>
          ) : (
            <SearchableCustomersTable customers={detail.data.customers} />
          )}
        </SectionCard>
      )}
    </div>
  );
}
