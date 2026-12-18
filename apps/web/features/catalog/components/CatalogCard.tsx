import React from "react";
import Link from "next/link";
import type { CatalogEntry } from "@/types";
import { formatDate } from "@/utils/formatters";
import { ExternalLink } from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";

interface CatalogCardProps {
  entry: CatalogEntry;
  actions?: React.ReactNode;
}

export function CatalogCard({ entry, actions }: CatalogCardProps) {
  return (
    <Card className="flex flex-col justify-between border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.7)] hover:border-[#ccff00] transition-colors rounded-xs group">
      <CardHeader className="pb-3 border-b border-[#222222]">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className="font-mono text-[10px] tracking-wider uppercase border-[#333333] text-[#aaaaaa]"
          >
            {entry.type === "SASTRA" ? "Prosa / Sastra" : "Kumpulan Puisi"}
          </Badge>
          <span className="font-mono text-[10px] text-[#666666] uppercase tracking-wider">
            {formatDate(entry.publishedAt)}
          </span>
        </div>
        <CardTitle className="font-serif text-xl font-bold leading-snug mt-2 text-white group-hover:text-[#ccff00] transition-colors">
          {entry.title}
        </CardTitle>
        <CardDescription className="font-mono text-xs uppercase tracking-wider text-[#888888]">
          Penulis: <span className="text-[#cccccc] font-semibold">{entry.authorName}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 pt-4 flex-1 flex flex-col justify-between">
        <div className="rounded-xs border border-[#222222] bg-[#0c0c0c] p-3 font-mono text-xs text-[#aaaaaa] leading-relaxed">
          {entry.detailSummary}
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#222222] text-xs">
          <span className="font-mono text-[11px] text-[#777777] truncate">
            /{entry.slug}
          </span>
          {entry.submissionId ? (
            <Link href={`/dashboard/submissions/${entry.submissionId}`}>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 font-mono text-xs uppercase tracking-wider h-8 border-2 border-[#333333] bg-[#161616] hover:border-[#ccff00] hover:text-[#ccff00]"
              >
                Arsip Kurasi
                <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#ccff00] shrink-0">
              Terbit Publik
            </span>
          )}
        </div>
        {actions}
      </CardContent>
    </Card>
  );
}
