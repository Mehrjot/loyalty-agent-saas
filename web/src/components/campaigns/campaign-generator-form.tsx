"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CHANNEL_META } from "@/lib/segments";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/types";

const CHANNELS = Object.keys(CHANNEL_META);

const GOAL_PRESETS = [
  "Win back customers who haven't ordered in a while",
  "Reward our most loyal, high-value customers",
  "Welcome and onboard new customers",
  "Drive repeat purchases and increase order frequency",
];

export function CampaignGeneratorForm({
  onGenerated,
  generate,
  loading,
  error,
}: {
  onGenerated: (c: Campaign) => void;
  generate: (input: {
    brand: string;
    goal: string;
    channels?: string[];
  }) => Promise<Campaign | null>;
  loading: boolean;
  error: string | null;
}) {
  const [brand, setBrand] = useState("");
  const [goal, setGoal] = useState("");
  const [channels, setChannels] = useState<string[]>([]);

  function toggleChannel(ch: string) {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]
    );
  }

  async function submit() {
    if (!brand.trim() || !goal.trim()) return;
    const result = await generate({
      brand: brand.trim(),
      goal: goal.trim(),
      channels: channels.length ? channels : undefined,
    });
    if (result) onGenerated(result);
  }

  const valid = brand.trim() && goal.trim();

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="brand">Brand name</Label>
        <Input
          id="brand"
          placeholder="e.g. Aroma Coffee"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="goal">Campaign goal</Label>
        <Textarea
          id="goal"
          placeholder="Describe what you want this campaign to achieve…"
          rows={3}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
        />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {GOAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setGoal(preset)}
              className="rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {preset.length > 38 ? preset.slice(0, 36) + "…" : preset}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Channels (optional)</Label>
        <p className="text-xs text-muted-foreground">
          Leave empty to let the AI recommend the best channels.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {CHANNELS.map((ch) => {
            const active = channels.includes(ch);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => toggleChannel(ch)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40"
                )}
              >
                {CHANNEL_META[ch].label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <Button onClick={submit} disabled={!valid || loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating campaign…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate campaign
          </>
        )}
      </Button>
    </div>
  );
}
