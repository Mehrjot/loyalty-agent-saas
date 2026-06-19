"use client";

import { useMemo, useState } from "react";
import { Plus, Filter, Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatNumber } from "@/lib/format";
import type { Customer } from "@/lib/types";

export interface CustomSegment {
  id: string;
  name: string;
  field: Field;
  op: Op;
  value: number;
  value2: number;
  count: number;
}

type Field =
  | "total_spend"
  | "orders_count"
  | "last_order_days_ago";
type Op = "gte" | "lte" | "eq" | "between";

const FIELD_LABEL: Record<Field, string> = {
  total_spend: "Total spend (₹)",
  orders_count: "Orders count",
  last_order_days_ago: "Days since last order",
};

const OP_LABEL: Record<Op, string> = {
  gte: "is at least",
  lte: "is at most",
  eq: "equals",
  between: "is between",
};

export function matchCustomer(c: Customer, seg: {
  field: Field;
  op: Op;
  value: number;
  value2: number;
}): boolean {
  const v = c[seg.field] as number;
  switch (seg.op) {
    case "gte":
      return v >= seg.value;
    case "lte":
      return v <= seg.value;
    case "eq":
      return v === seg.value;
    case "between":
      return v >= Math.min(seg.value, seg.value2) && v <= Math.max(seg.value, seg.value2);
  }
}

export function SegmentBuilder({
  customers,
  onCreate,
}: {
  customers: Customer[];
  onCreate: (segment: CustomSegment) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [field, setField] = useState<Field>("total_spend");
  const [op, setOp] = useState<Op>("gte");
  const [value, setValue] = useState("500");
  const [value2, setValue2] = useState("1000");

  const previewCount = useMemo(() => {
    const v = Number(value) || 0;
    const v2 = Number(value2) || 0;
    return customers.filter((c) =>
      matchCustomer(c, { field, op, value: v, value2: v2 })
    ).length;
  }, [customers, field, op, value, value2]);

  function reset() {
    setName("");
    setField("total_spend");
    setOp("gte");
    setValue("500");
    setValue2("1000");
  }

  function submit() {
    onCreate({
      id: crypto.randomUUID(),
      name: name.trim() || "Custom segment",
      field,
      op,
      value: Number(value) || 0,
      value2: Number(value2) || 0,
      count: previewCount,
    });
    setOpen(false);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Create segment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            Build an audience
          </DialogTitle>
          <DialogDescription>
            Define a rule and preview the matching audience in real time. The
            preview runs against your live customer data.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="seg-name">Segment name</Label>
            <Input
              id="seg-name"
              placeholder="e.g. Big spenders"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Condition</Label>
            <div className="grid grid-cols-2 gap-2">
              <Select value={field} onValueChange={(v) => setField(v as Field)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FIELD_LABEL).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={op} onValueChange={(v) => setOp(v as Op)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OP_LABEL).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
              {op === "between" && (
                <Input
                  type="number"
                  value={value2}
                  onChange={(e) => setValue2(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-4 py-3">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              Matching audience
            </span>
            <span className="text-lg font-semibold tabular-nums text-foreground">
              {formatNumber(previewCount)}
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={previewCount === 0}>
            Save segment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
