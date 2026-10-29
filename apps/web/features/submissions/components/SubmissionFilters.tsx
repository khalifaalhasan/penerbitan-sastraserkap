import React from "react";
import type { SubmissionStatus, SubmissionType } from "@/types";
import { Search, RotateCcw } from "@repo/ui/icons";
import { Input } from "@repo/ui/input";
import { Button } from "@repo/ui/button";

interface SubmissionFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedType: SubmissionType | "ALL";
  onTypeChange: (type: SubmissionType | "ALL") => void;
  selectedStatus: SubmissionStatus | "ALL";
  onStatusChange: (status: SubmissionStatus | "ALL") => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export function SubmissionFilters({
  search,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedStatus,
  onStatusChange,
  onResetFilters,
  hasActiveFilters,
}: SubmissionFiltersProps) {
  return (
    <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-4 sm:p-5 space-y-4 shadow-[4px_4px_0px_#1c1c1c]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#666666]" />
          <Input
            placeholder="Cari judul naskah, nama pena, genre sastra atau tema puisi..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Type Filter */}
        <div className="flex items-center gap-2">
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value as SubmissionType | "ALL")}
            className="h-10 rounded-xs border-2 border-[#333333] bg-[#161616] px-3 text-xs font-bold uppercase text-[#e0e0e0] focus:border-[#ccff00] focus:outline-none transition-colors"
          >
            <option value="ALL">Semua Jenis Karya</option>
            <option value="SASTRA">Prosa / Sastra</option>
            <option value="PUISI">Kumpulan Puisi</option>
          </select>

          {/* Status Filter Dropdown */}
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value as SubmissionStatus | "ALL")}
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

          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="h-10 gap-1.5 text-xs text-[#888888] hover:text-white border-2 border-[#333333]"
              title="Reset seluruh filter pencarian"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Reset</span>
            </Button>
          )}
        </div>
      </div>

      {/* Fast Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#222222]">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777] mr-1">
          Pintasan Status:
        </span>
        <button
          type="button"
          onClick={() => onStatusChange("ALL")}
          className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
            selectedStatus === "ALL"
              ? "border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
              : "border-[#333333] bg-[#161616] text-[#888888] hover:text-white"
          }`}
        >
          Semua
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("AWAITING_REVIEW")}
          className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
            selectedStatus === "AWAITING_REVIEW"
              ? "border-[#ffaa00] bg-[#ffaa00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
              : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#ffaa00]"
          }`}
        >
          Menunggu Review
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("IN_REVIEW")}
          className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
            selectedStatus === "IN_REVIEW"
              ? "border-[#00f0ff] bg-[#00f0ff] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
              : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#00f0ff]"
          }`}
        >
          Sedang Ditelaah
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("ACTION_REQUIRED")}
          className={`rounded-xs px-3 py-1 text-[11px] font-black uppercase tracking-wider transition-all border ${
            selectedStatus === "ACTION_REQUIRED"
              ? "border-[#ff3333] bg-[#ff3333] text-white shadow-[2px_2px_0px_#fff]"
              : "border-[#333333] bg-[#161616] text-[#888888] hover:text-[#ff5555]"
          }`}
        >
          Perlu Revisi
        </button>
        <button
          type="button"
          onClick={() => onStatusChange("APPROVED")}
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
  );
}
