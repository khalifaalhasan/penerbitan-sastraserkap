"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import {
  submissionService,
  type PaginatedResult,
} from "@/services/submission-service";
import type { Submission, SubmissionStatus, SubmissionType } from "@/types";
import { Plus, Clock, AlertCircle, RotateCcw } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Card, CardContent } from "@repo/ui/card";
import { SubmissionFilters } from "../components/SubmissionFilters";
import { SubmissionTable } from "../components/SubmissionTable";
import { SubmissionPagination } from "../components/SubmissionPagination";

export function SubmissionsListContainer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeRole, currentUser } = useAuth();

  const statusParam = searchParams.get("status") as SubmissionStatus | null;

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<SubmissionStatus | "ALL">(
    statusParam || "ALL"
  );
  const [selectedType, setSelectedType] = useState<SubmissionType | "ALL">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [result, setResult] = useState<PaginatedResult<Submission>>({
    data: [],
    meta: { total: 0, page: 1, limit: 6, totalPages: 1 },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sinkronisasi status filter dari query parameter URL jika berubah dari luar (misal: navigasi kartu dashboard)
  useEffect(() => {
    const currentParam = searchParams.get("status") as SubmissionStatus | null;
    setSelectedStatus(currentParam || "ALL");
  }, [searchParams]);

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Mengambil data naskah terpaginasi dari Backend API GET /api/v1/submissions
      const res = await submissionService.getSubmissions({
        status: selectedStatus,
        type: selectedType,
        search: search,
        page: currentPage,
        limit: 6,
      });
      setResult(res);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal memuat daftar naskah dari server backend."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, selectedStatus, selectedType, search, currentPage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handler saat filter status diubah, perbarui URL query parameter secara reaktif
  const handleStatusChange = (status: SubmissionStatus | "ALL") => {
    setSelectedStatus(status);
    setCurrentPage(1);

    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    const query = params.toString();
    router.replace(`/dashboard/submissions${query ? `?${query}` : ""}`);
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedStatus("ALL");
    setSelectedType("ALL");
    setCurrentPage(1);
    router.replace("/dashboard/submissions");
  };

  const hasActiveFilters =
    search.trim() !== "" || selectedStatus !== "ALL" || selectedType !== "ALL";

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
            {activeRole === "ADMIN" ? "Semua Naskah Masuk." : "Daftar Naskah Saya."}
          </h1>
          <p className="mt-1 text-xs text-[#888888]">
            {activeRole === "ADMIN"
              ? "Antrean penelaahan dan kurasi naskah yang diajukan oleh para penulis."
              : "Daftar naskah puisi dan karya sastra yang telah Anda ajukan ke dewan redaksi."}
          </p>
        </div>

        {activeRole === "USER" && (
          <Link href="/dashboard/submissions/new">
            <Button className="gap-2 shadow-[3px_3px_0px_#ffffff] text-xs">
              <Plus className="h-4 w-4" />
              Ajukan Naskah Baru
            </Button>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <SubmissionFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        selectedType={selectedType}
        onTypeChange={(type) => {
          setSelectedType(type);
          setCurrentPage(1);
        }}
        selectedStatus={selectedStatus}
        onStatusChange={handleStatusChange}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Error state */}
      {errorMessage ? (
        <div className="rounded-xs border-2 border-[#ff3333] bg-[#111111] p-8 text-center space-y-4 shadow-[4px_4px_0px_#ff3333]">
          <AlertCircle className="mx-auto h-10 w-10 text-[#ff5555]" />
          <h3 className="font-serif italic font-bold text-white text-base">
            Gagal Memuat Naskah
          </h3>
          <p className="text-xs text-[#aaaaaa]">{errorMessage}</p>
          <Button
            onClick={loadData}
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
          <p className="text-xs text-[#888888]">Mengambil daftar naskah dari server...</p>
        </div>
      ) : (
        <>
          {/* Table Section */}
          <Card className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] shadow-[4px_4px_0px_#1c1c1c]">
            <CardContent className="p-0">
              <SubmissionTable
                submissions={result.data}
                activeRole={activeRole}
                onResetFilters={handleResetFilters}
              />
            </CardContent>
          </Card>

          {/* Pagination */}
          {result.meta.totalPages > 1 && (
            <SubmissionPagination
              page={currentPage}
              totalPages={result.meta.totalPages}
              total={result.meta.total}
              onPageChange={(page) => setCurrentPage(page)}
            />
          )}
        </>
      )}
    </div>
  );
}
