"use client";

import React, { useState, useEffect } from "react";
import { submissionService } from "@/services/submission-service";
import type { CatalogEntry } from "@/types";
import { BookMarked, Search } from "@repo/ui/icons";
import { Card, CardContent } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { CatalogCard } from "../components/CatalogCard";

export function CatalogContainer() {
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    submissionService
      .getCatalog()
      .then((list) => {
        if (active) setCatalog(list);
      })
      .catch(() => {
        if (active) setCatalog([]);
      });
    return () => {
      active = false;
    };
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
            </div>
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
            <h3 className="mt-3 font-serif text-base font-bold text-white">
              Belum Ada Karya Terbit
            </h3>
            <p className="mt-1 font-mono text-xs text-[#888888] max-w-sm mx-auto">
              Karya akan otomatis muncul di sini begitu status kurasi diubah menjadi "APPROVED" oleh editor.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((entry) => (
            <CatalogCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
