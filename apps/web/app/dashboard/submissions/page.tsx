"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "../../../contexts/auth-context";
import {
  submissionService,
  type PaginatedResult,
} from "../../../services/submission-service";
import type { Submission, SubmissionStatus, SubmissionType } from "../../../types";
import {
  Search,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  RotateCcw,
  BookOpen,
} from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Badge } from "@repo/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/table";
import { STATUS_MAP, formatDate, formatType } from "../../../lib/status-utils";

function SubmissionsContent() {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
            {activeRole === "ADMIN" ? "Semua Naskah Masuk." : "Daftar Naskah Saya."}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#888888]">
            {activeRole === "ADMIN"
              ? "Kelola proses kurasi naskah sastra & puisi dari para penulis. Filter berdasarkan status telaah atau jenis karya."
              : "Daftar naskah manuskrip yang telah atau sedang Anda ajukan ke dewan redaksi."}
          </p>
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
      <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-4 sm:p-5 space-y-4 shadow-[4px_4px_0px_#1c1c1c]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#666666]" />
            <Input
              placeholder="Cari judul naskah, nama pena, genre sastra atau tema puisi..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value as SubmissionType | "ALL");
                setCurrentPage(1);
              }}
              className="h-10 rounded-xs border-2 border-[#333333] bg-[#161616] px-3 text-xs font-bold uppercase text-[#e0e0e0] focus:border-[#ccff00] focus:outline-none transition-colors"
            >
              <option value="ALL">Semua Jenis Karya</option>
              <option value="SASTRA">Prosa / Sastra</option>
              <option value="PUISI">Kumpulan Puisi</option>
            </select>

            {/* Status Filter Dropdown */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value as SubmissionStatus | "ALL");
                setCurrentPage(1);
              }}
              className="h-10 rounded-xs border-2 border-[#333333] bg-[#161616] px-3 text-xs font-bold uppercase text-[#e0e0e0] focus:border-[#ccff00] focus:outline-none transition-colors"
            >
              <option value="ALL">Semua Status</option>
              <option value="AWAITING_REVIEW">Menunggu Review</option>
              <option value="IN_REVIEW">Sedang Ditelaah</option>
              <option value="ACTION_REQUIRED">Perlu Revisi Penulis</option>
              <option value="RESUBMITTED">Revisi Terkirim</option>
              <option value="APPROVED">Disetujui / Terbit</option>
              <option value="REJECTED">Tidak Diterima</option>
              <option value="DRAFT">Draf Mandiri</option>
            </select>

            {(search || selectedStatus !== "ALL" || selectedType !== "ALL") && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="gap-1.5 text-xs text-[#888888] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Status Quick Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs pt-1 border-t border-[#222222]">
          <button
            onClick={() => {
              setSelectedStatus("ALL");
              setCurrentPage(1);
            }}
            className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
              selectedStatus === "ALL"
                ? "border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
                : "border-[#333333] bg-[#161616] text-[#888888] hover:text-white"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => {
              setSelectedStatus("AWAITING_REVIEW");
              setCurrentPage(1);
            }}
            className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
              selectedStatus === "AWAITING_REVIEW"
                ? "border-[#ffaa00] bg-[#ffaa00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
                : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#ffaa00]"
            }`}
          >
            Menunggu Review
          </button>
          <button
            onClick={() => {
              setSelectedStatus("IN_REVIEW");
              setCurrentPage(1);
            }}
            className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
              selectedStatus === "IN_REVIEW"
                ? "border-[#00f0ff] bg-[#00f0ff] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
                : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#00f0ff]"
            }`}
          >
            Sedang Ditelaah
          </button>
          <button
            onClick={() => {
              setSelectedStatus("ACTION_REQUIRED");
              setCurrentPage(1);
            }}
            className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
              selectedStatus === "ACTION_REQUIRED"
                ? "border-[#ff3333] bg-[#ff3333] text-white shadow-[2px_2px_0px_#fff]"
                : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#ff5555]"
            }`}
          >
            Perlu Revisi
          </button>
          <button
            onClick={() => {
              setSelectedStatus("APPROVED");
              setCurrentPage(1);
            }}
            className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
              selectedStatus === "APPROVED"
                ? "border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
                : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#ccff00]"
            }`}
          >
            Disetujui
          </button>
        </div>
      </div>

      {/* Submissions Table / List */}
      <Card>
        <CardContent className="p-0">
          {result.data.length === 0 ? (
            <div className="py-16 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/40" />
              <h3 className="mt-3 text-base font-semibold text-foreground">
                Tidak ada naskah ditemukan
              </h3>
              <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
                Kriteria pencarian atau filter yang Anda gunakan tidak cocok dengan data apapun.
              </p>
              <div className="mt-4">
                <Button variant="outline" size="sm" onClick={handleResetFilters}>
                  Bersihkan Filter
                </Button>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[38%]">Judul & Genre</TableHead>
                  <TableHead className="w-[18%]">
                    {activeRole === "ADMIN" ? "Penulis" : "Jenis Karya"}
                  </TableHead>
                  <TableHead className="w-[18%]">Tanggal Diajukan</TableHead>
                  <TableHead className="w-[16%]">Status</TableHead>
                  <TableHead className="w-[10%] text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.data.map((sub) => {
                  const meta = STATUS_MAP[sub.status];
                  return (
                    <TableRow key={sub.id} className="group">
                      <TableCell className="font-medium">
                        <Link
                          href={`/dashboard/submissions/${sub.id}`}
                          className="font-semibold text-foreground hover:underline decoration-primary underline-offset-4"
                        >
                          {sub.title}
                        </Link>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {sub.sastraDetail?.genre ||
                            (sub.puisiDetail && `Tema: ${sub.puisiDetail.theme}`) ||
                            sub.description}
                        </p>
                      </TableCell>

                      <TableCell className="text-xs">
                        {activeRole === "ADMIN" ? (
                          <div>
                            <span className="font-medium text-foreground">
                              {sub.authorBio?.penName || sub.authorName}
                            </span>
                            <span className="block text-muted-foreground text-[11px]">
                              {sub.authorEmail}
                            </span>
                          </div>
                        ) : (
                          <Badge variant="outline" className="text-[11px]">
                            {formatType(sub.type)}
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(sub.submittedAt || sub.createdAt)}
                      </TableCell>

                      <TableCell>
                        <Badge variant={meta.badgeVariant} className="text-xs">
                          {meta.label}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <Link href={`/dashboard/submissions/${sub.id}`}>
                          <Button variant="ghost" size="sm" className="gap-1 text-xs">
                            <Eye className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Detail</span>
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {/* Pagination Controls */}
          {result.meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3 sm:px-6">
              <div className="text-xs text-muted-foreground">
                Menampilkan halaman{" "}
                <span className="font-semibold text-foreground">
                  {result.meta.page}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-foreground">
                  {result.meta.totalPages}
                </span>{" "}
                (Total {result.meta.total} naskah)
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={result.meta.page <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="gap-1 text-xs"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={result.meta.page >= result.meta.totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(result.meta.totalPages, p + 1))
                  }
                  className="gap-1 text-xs"
                >
                  Selanjutnya
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubmissionsListPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-muted-foreground">
          Memuat daftar naskah...
        </div>
      }
    >
      <SubmissionsContent />
    </Suspense>
  );
}

