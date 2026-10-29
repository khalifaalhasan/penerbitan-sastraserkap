import React from "react";
import type { SubmissionStatusHistory } from "@/types";
import { STATUS_MAP } from "@/constants/status.constants";
import { formatDate } from "@/utils/formatters";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";

interface SubmissionAuditTimelineProps {
  statusHistory: SubmissionStatusHistory[];
}

export function SubmissionAuditTimeline({
  statusHistory,
}: SubmissionAuditTimelineProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">
          Riwayat Status & Catatan Editorial
        </CardTitle>
        <CardDescription />
      </CardHeader>
      <CardContent>
        <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
          {statusHistory.map((item) => {
            const targetMeta = STATUS_MAP[item.toStatus];
            return (
              <div key={item.id} className="relative text-xs space-y-1">
                {/* Timeline Dot */}
                <span className="absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-background border-2 border-primary" />

                <div className="flex flex-wrap items-center justify-between gap-1">
                  <Badge variant={targetMeta.badgeVariant} className="text-[10px]">
                    {targetMeta.label}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                <p className="font-semibold text-foreground">
                  {item.actorName}{" "}
                  <span className="font-normal text-muted-foreground">
                    ({item.actorRole})
                  </span>
                </p>

                {item.note && (
                  <div className="rounded-md bg-muted/60 p-2.5 text-foreground/90 mt-1.5 text-xs leading-relaxed border">
                    "{item.note}"
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
