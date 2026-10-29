"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import {
  submissionService,
  type PaginatedResult,
} from "@/services/submission-service";
import type { Submission, SubmissionStatus, SubmissionType } from "@/types";
import { Plus } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Card, CardContent } from "@repo/ui/card";
import { SubmissionFilters } from "../components/SubmissionFilters";
import { SubmissionTable } from "../components/SubmissionTable";
import { SubmissionPagination } from "../components/SubmissionPagination";

export function SubmissionsListContainer() {
  const { activeRole, currentUser } = useAuth();
  const searchParams = useSearchParams();

  const initialStatusParam = searchParams.get("status") as SubmissionStatus | null;

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<SubmissionStatus | "ALL">(
    initialStatusParam || "ALL"
  );
  const [selectedType, setSelectedType] = useState<SubmissionType | "ALL">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [result, setResult] = useState<PaginatedResult<Submission>>({
    data: [],
    meta: { total: 0, page: 1, limit: 6, totalPages: 1 },
  });

  const loadData = () => {
    // Data Dummy: Mengambil data naskah simulasi terpaginasi dari submissionService lokal
    // Disini: Hubungkan fungsi ini dengan endpoint GET /submissions?status={status}&type={type}&search={search}&page={page}&limit={limit}
    const res = submissionService.getSubmissions({
      role: activeRole,
      userId: currentUser.id,
      status: selectedStatus,
      type: selectedType,
      search: search,
      page: currentPage,
      limit: 6,
    });
    setResult(res);
  };

  useEffect(() => {
    loadData();
  }, [activeRole, currentUser.id, selectedStatus, selectedType, search, currentPage]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedStatus("ALL");
    setSelectedType("ALL");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" || selectedStatus !== "ALL" || selectedType !== "ALL";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
            {activeRole === "ADMIN" ? "Semua Naskah Masuk." : "Daftar Naskah Saya."}
          </h1>
        </div>

        {activeRole === "USER" && (
          <Link href="/dashboard/submissions/new">
            <Button className="gap-2 shadow-[3px_3px_0px_#ffffff]">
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
        onStatusChange={(status) => {
          setSelectedStatus(status);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Submissions Table & Pagination Card */}
      <Card className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] shadow-[4px_4px_0px_#1c1c1c]">
        <CardContent className="p-0">
          <SubmissionTable
            submissions={result.data}
            activeRole={activeRole}
            onResetFilters={handleResetFilters}
          />

          <SubmissionPagination
            page={result.meta.page}
            totalPages={result.meta.totalPages}
            total={result.meta.total}
            onPageChange={setCurrentPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
