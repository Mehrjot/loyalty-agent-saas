"use client";

import { useState } from "react";
import {
  Server,
  Cpu,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Database,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatRow } from "@/components/shared/stat-row";
import { CSVImporter } from "@/components/customers/csv-importer";
import { RestartTourButton } from "@/components/onboarding/onboarding-tour";
import { api, API_BASE } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const ENV_VARS = [
  { key: "PORT", desc: "Backend HTTP port", example: "4000" },
  { key: "MONGO_URI", desc: "MongoDB connection string", example: "mongodb://…" },
  { key: "MYSQL_HOST", desc: "MySQL host", example: "127.0.0.1" },
  { key: "MYSQL_DATABASE", desc: "MySQL database name", example: "loyalty_agent" },
  {
    key: "ANTHROPIC_API_KEY",
    desc: "Enables live AI (blank = mock mode)",
    example: "sk-ant-…",
  },
  {
    key: "ANTHROPIC_MODEL",
    desc: "Model used for generation",
    example: "claude-sonnet-4-6",
  },
];

export default function SettingsPage() {
  const health = useApi(() => api.health());
  const [compact, setCompact] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const online = !health.error && !!health.data;
  const live = health.data?.llmMode === "live";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Connection status, AI model configuration, and platform preferences."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* API status */}
        <SectionCard
          title="API connection"
          description="Backend service health"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={health.refetch}
              disabled={health.loading}
            >
              <RefreshCw
                className={cn("h-4 w-4", health.loading && "animate-spin")}
              />
              Test
            </Button>
          }
        >
          {health.loading ? (
            <Skeleton className="h-28 w-full" />
          ) : (
            <div className="space-y-1">
              <div className="mb-3 flex items-center gap-2">
                {online ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-600" />
                )}
                <span className="font-medium text-foreground">
                  {online ? "Connected" : "Unreachable"}
                </span>
              </div>
              <StatRow
                label="Base URL"
                value={<code className="text-xs">{API_BASE}</code>}
              />
              <StatRow
                label="Health endpoint"
                value={
                  <Badge variant={online ? "success" : "destructive"}>
                    {online ? "200 OK" : "Offline"}
                  </Badge>
                }
              />
              <StatRow
                label="AI mode"
                value={
                  <Badge variant={live ? "default" : "warning"}>
                    {live ? "Live AI" : "Mock AI"}
                  </Badge>
                }
              />
            </div>
          )}
          {health.error && (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {health.error}
            </p>
          )}
        </SectionCard>

        {/* Model config */}
        <SectionCard
          title="AI model"
          description="Generation engine for campaigns and offers"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Cpu className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">Claude (Anthropic)</p>
              <p className="text-sm text-muted-foreground">
                Campaign copy and per-segment offers are generated through the
                Anthropic Messages API, with a deterministic mock fallback when
                no key is configured.
              </p>
            </div>
          </div>
          <div className="mt-4">
            <StatRow
              label="Provider"
              value={
                <span className="flex items-center gap-1.5">
                  <Server className="h-3.5 w-3.5 text-muted-foreground" />
                  Anthropic
                </span>
              }
            />
            <StatRow
              label="Mode"
              value={
                <Badge variant={live ? "default" : "warning"}>
                  {health.loading ? "—" : live ? "Live" : "Mock"}
                </Badge>
              }
            />
            <StatRow
              label="Model"
              value={
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <KeyRound className="h-3.5 w-3.5" />
                  Set via ANTHROPIC_MODEL
                </span>
              }
            />
          </div>
        </SectionCard>
      </div>

      {/* Environment configuration */}
      <SectionCard
        title="Environment configuration"
        description="Backend environment variables (configured server-side)"
        action={<Database className="h-4 w-4 text-muted-foreground" />}
      >
        <div className="divide-y divide-border">
          {ENV_VARS.map((v) => (
            <div
              key={v.key}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <code className="text-sm font-medium text-foreground">
                  {v.key}
                </code>
                <p className="text-xs text-muted-foreground">{v.desc}</p>
              </div>
              <code className="rounded bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                {v.example}
              </code>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Platform preferences */}
      <SectionCard
        title="Platform preferences"
        description="Display options for this session"
        action={<SlidersHorizontal className="h-4 w-4 text-muted-foreground" />}
      >
        <div className="space-y-1">
          <ToggleRow
            label="Compact tables"
            desc="Tighter row spacing in data tables"
            checked={compact}
            onChange={setCompact}
          />
          <ToggleRow
            label="Auto-refresh dashboards"
            desc="Periodically re-fetch live metrics"
            checked={autoRefresh}
            onChange={setAutoRefresh}
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Preferences are session-scoped in this build. Wire them to a user
          settings endpoint to persist.
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium text-foreground">Product tour</p>
            <p className="text-xs text-muted-foreground">
              Replay the first-time onboarding walkthrough
            </p>
          </div>
          <RestartTourButton />
        </div>
      </SectionCard>

      {/* Bulk customer import */}
      <SectionCard
        title="Bulk customer import"
        description="Upload customer CSV or paste data directly"
        action={<Upload className="h-4 w-4 text-muted-foreground" />}
      >
        <CSVImporter onSuccess={() => {
          // Optionally trigger a refetch of customer counts here
        }} />
      </SectionCard>
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border py-3 last:border-0">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}
