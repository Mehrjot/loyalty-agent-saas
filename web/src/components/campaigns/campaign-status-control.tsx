"use client";

import { toast } from "sonner";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import type { CampaignStatus } from "@/lib/types";

const STATUSES: CampaignStatus[] = ["draft", "active", "paused", "completed"];

export function CampaignStatusControl({
  campaignId,
  status,
  onChange,
}: {
  campaignId: string;
  status: CampaignStatus;
  onChange?: (s: CampaignStatus) => void;
}) {
  const [value, setValue] = useState<CampaignStatus>(status);
  const [saving, setSaving] = useState(false);

  async function update(next: CampaignStatus) {
    const prev = value;
    setValue(next);
    setSaving(true);
    try {
      await api.updateCampaignStatus(campaignId, next);
      onChange?.(next);
      toast.success(`Status updated to ${next}`);
    } catch (err) {
      setValue(prev);
      toast.error(
        err instanceof Error ? err.message : "Couldn't update status"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Select value={value} onValueChange={(v) => update(v as CampaignStatus)} disabled={saving}>
      <SelectTrigger className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((s) => (
          <SelectItem key={s} value={s} className="capitalize">
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
