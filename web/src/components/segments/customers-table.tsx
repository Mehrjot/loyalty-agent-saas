"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, initials } from "@/lib/format";
import type { Customer } from "@/lib/types";
import { cn } from "@/lib/utils";

const TIER_STYLE: Record<string, string> = {
  platinum: "bg-slate-800 text-white ring-slate-700",
  gold: "bg-amber-50 text-amber-700 ring-amber-600/20",
  silver: "bg-slate-100 text-slate-600 ring-slate-400/30",
  bronze: "bg-orange-50 text-orange-700 ring-orange-600/20",
};

export function CustomersTable({ customers }: { customers: Customer[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>City</TableHead>
          <TableHead className="text-right">Total spend</TableHead>
          <TableHead className="text-right">Orders</TableHead>
          <TableHead>Tier</TableHead>
          <TableHead className="text-right">Last order</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((c) => (
          <TableRow key={c.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials(c.name)}
                </div>
                <div>
                  <p className="font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">{c.city}</TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatCurrency(c.total_spend)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {c.orders_count}
            </TableCell>
            <TableCell>
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset",
                  TIER_STYLE[c.loyalty_tier] ?? TIER_STYLE.bronze
                )}
              >
                {c.loyalty_tier}
              </span>
            </TableCell>
            <TableCell className="text-right text-sm text-muted-foreground">
              {c.last_order_days_ago}d ago
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
