"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { submissionService } from "../../../services/submission-service";
import type { CatalogEntry } from "../../../types";
import {
  BookMarked,
  BookOpen,
  Feather,
  Sparkles,
  ExternalLink,
  Search,
} from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { Input } from "@repo/ui/input";
import { Button } from "@repo/ui/button";
import { formatDate } from "../../../lib/status-utils";

export default function CatalogDashboardPage() {
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const list = submissionService.getCatalog();
    setCatalog(list);
  }, []);

  const filtered = catalog.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.authorName.toLowerCase().includes(search.toLowerCase()) ||
      item.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b-2 border-[#262626] pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Katalog Terbit Penerbitan
              </h1>
              {/* <Badge variant="success" className="gap-1 font-mono text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="h-3 w-3" />
                Live Auto-Publish
              </Badge> */}
            </div>
            {/* <p className="mt-1 text-sm text-[#888888]">
              Daftar karya sastra dan puisi yang telah disetujui (APPROVED) oleh dewan redaksi dan otomatis terbit ke katalog publik Sastra Serkap.
            </p> */}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#888888]" />
        <Input
          placeholder="Cari judul buku terbit atau nama penulis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-[#181818] border-2 border-[#333333] text-white rounded-xs focus:border-[#ccff00]"
        />
      </div>

      {/* Catalog Cards Grid */}
      {filtered.length === 0 ? (
        <Card className="border-2 border-[#2b2b2b] bg-[#121212]">
          <CardContent className="py-16 text-center">
            <BookMarked className="mx-auto h-12 w-12 text-[#444444]" />
            <h3 className="mt-3 font-serif text-base font-bold text-white">Belum Ada Karya Terbit</h3>
            <p className="mt-1 font-mono text-xs text-[#888888] max-w-sm mx-auto">
              Karya akan otomatis muncul di sini begitu status kurasi diubah menjadi "APPROVED" oleh editor.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((entry) => (
            <Card
              key={entry.id}
              className="flex flex-col justify-between border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.7)] hover:border-[#ccff00] transition-colors rounded-xs group"
            >
              <CardHeader className="pb-3 border-b border-[#222222]">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="font-mono text-[10px] tracking-wider uppercase border-[#333333] text-[#aaaaaa]">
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

                <div className="flex items-center justify-between pt-3 border-t border-[#222222] text-xs">
                  {/* <span className="font-mono text-[11px] text-[#666666] truncate max-w-[170px]">
                    /katalog/{entry.slug}
                  </span> */}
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
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

