"use client";

import React, { useState, useEffect, useCallback } from "react";
import { catalogService } from "@/services/catalog.service";
import type { CatalogEntry } from "@/types";
import { BookMarked, Search, Clock, AlertCircle, RotateCcw } from "@repo/ui/icons";
import { Card, CardContent } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Button } from "@repo/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { CatalogCard } from "../components/CatalogCard";
import { CatalogEditor } from "../components/CatalogEditor";

export function CatalogContainer() {
  const { activeRole } = useAuth();
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Mengambil daftar karya terbit dari endpoint GET /api/v1/catalog
      const result = await catalogService.getCatalog({
        search: search.trim() || undefined,
        limit: 50,
      });
      setCatalog(result.data);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal memuat katalog terbit dari server backend."
      );
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCatalog();
    }, 300);
    return () => clearTimeout(timer);
  }, [loadCatalog]);

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="border-b-2 border-[#262626] pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Katalog Terbit Penerbitan
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#888888]">
              Daftar naskah karya sastra dan antologi puisi yang telah disetujui (Approved) dan dipublikasikan resmi.
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#888888]" />
        <Input
          placeholder="Cari judul buku terbit atau nama penulis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-[#181818] border-2 border-[#333333] text-white rounded-xs focus:border-[#ccff00]"
        />
      </div>

      {/* States: Error, Loading, Empty, or Data Grid */}
      {errorMessage ? (
        <div className="rounded-xs border-2 border-[#ff3333] bg-[#111111] p-8 text-center space-y-4 shadow-[4px_4px_0px_#ff3333]">
          <AlertCircle className="mx-auto h-10 w-10 text-[#ff5555]" />
          <h3 className="font-serif italic font-bold text-white text-base">
            Gagal Memuat Katalog
          </h3>
          <p className="text-xs text-[#aaaaaa]">{errorMessage}</p>
          <Button
            onClick={loadCatalog}
            variant="outline"
            size="sm"
            className="gap-2 text-xs border-2 border-[#333333]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Coba Lagi
          </Button>
        </div>
      ) : isLoading ? (
        <div className="py-20 text-center space-y-3">
          <Clock className="mx-auto h-8 w-8 animate-spin text-[#ccff00]" />
          <p className="text-xs text-[#888888]">Mengambil data katalog publik dari server...</p>
        </div>
      ) : catalog.length === 0 ? (
        <Card className="border-2 border-[#2b2b2b] bg-[#121212]">
          <CardContent className="py-16 text-center">
            <BookMarked className="mx-auto h-12 w-12 text-[#444444]" />
            <h3 className="mt-3 font-serif text-base font-bold text-white">
              Belum Ada Karya Terbit
            </h3>
            <p className="mt-1 font-mono text-xs text-[#888888] max-w-sm mx-auto">
              Karya akan otomatis muncul di sini begitu status kurasi naskah diubah menjadi "APPROVED" oleh editor.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {catalog.map((entry) => (
            <CatalogCard
              key={entry.id}
              entry={entry}
              actions={
                activeRole === "ADMIN" && (
                  <CatalogEditor entry={entry} onSaved={loadCatalog} />
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
