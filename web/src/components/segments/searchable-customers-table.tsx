"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CustomersTable } from "@/components/segments/customers-table";
import { EmptyState } from "@/components/shared/empty-state";
import { formatNumber } from "@/lib/format";
import type { Customer } from "@/lib/types";

/**
 * Wraps CustomersTable with a live client-side search over name, email,
 * and city. Keeps the table component itself dumb and reusable.
 */
export function SearchableCustomersTable({
  customers,
}: {
  customers: Customer[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, query]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 px-6 pb-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or city…"
            className="pl-9 pr-9"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <span className="hidden whitespace-nowrap text-sm text-muted-foreground sm:block">
          {formatNumber(filtered.length)} of {formatNumber(customers.length)}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 pb-6">
          <EmptyState
            icon={Search}
            title="No matching customers"
            description={`Nothing matched "${query}". Try a different name, email, or city.`}
          />
        </div>
      ) : (
        <CustomersTable customers={filtered} />
      )}
    </div>
  );
}
