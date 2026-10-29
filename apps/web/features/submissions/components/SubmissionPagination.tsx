import React from "react";
import { ChevronLeft, ChevronRight } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";

interface SubmissionPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (newPage: number) => void;
}

export function SubmissionPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: SubmissionPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-[#262626] px-4 py-3 sm:px-6">
      <div className="text-xs text-muted-foreground">
        Menampilkan halaman{" "}
        <span className="font-semibold text-foreground">{page}</span> dari{" "}
        <span className="font-semibold text-foreground">{totalPages}</span> (Total{" "}
        {total} naskah)
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="gap-1 text-xs"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Sebelumnya
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="gap-1 text-xs"
        >
          Selanjutnya
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
