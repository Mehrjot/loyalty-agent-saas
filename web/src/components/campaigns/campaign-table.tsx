"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatRelative } from "@/lib/format";
import { segmentLabel, channelLabel } from "@/lib/segments";
import type { Campaign } from "@/lib/types";

export function CampaignTable({ campaigns }: { campaigns: Campaign[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Brand & goal</TableHead>
          <TableHead>Segments</TableHead>
          <TableHead>Channels</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {campaigns.map((c) => (
          <TableRow key={c._id}>
            <TableCell>
              <Link href={`/campaigns/${c._id}`} className="block max-w-xs">
                <p className="font-medium text-foreground hover:text-primary">
                  {c.brand}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {c.goal}
                </p>
              </Link>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {c.recommendedSegments.slice(0, 2).map((s) => (
                  <Badge key={s} variant="secondary">
                    {segmentLabel(s)}
                  </Badge>
                ))}
                {c.recommendedSegments.length > 2 && (
                  <Badge variant="secondary">
                    +{c.recommendedSegments.length - 2}
                  </Badge>
                )}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {c.channels.slice(0, 2).map((ch) => (
                  <Badge key={ch} variant="outline">
                    {channelLabel(ch)}
                  </Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>
              <StatusBadge status={c.status} />
            </TableCell>
            <TableCell className="text-right text-sm text-muted-foreground">
              {formatRelative(c.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
