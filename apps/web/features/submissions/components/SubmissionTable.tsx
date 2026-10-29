import React from "react";
import Link from "next/link";
import type { Role, Submission } from "@/types";
import { STATUS_MAP } from "@/constants/status.constants";
import { formatDate, formatType } from "@/utils/formatters";
import { Eye, FileText } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/table";

interface SubmissionTableProps {
  submissions: Submission[];
  activeRole: Role;
  onResetFilters: () => void;
}

export function SubmissionTable({
  submissions,
  activeRole,
  onResetFilters,
}: SubmissionTableProps) {
  if (submissions.length === 0) {
    return (
      <div className="py-16 text-center">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-sm font-semibold text-foreground">
          Tidak ada naskah ditemukan
        </h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
          Kriteria pencarian atau filter yang Anda gunakan tidak cocok dengan data apapun.
        </p>
        <div className="mt-4">
          <Button variant="outline" size="sm" onClick={onResetFilters}>
            Bersihkan Filter
          </Button>
        </div>
      </div>
    );
  }

  return (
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
        {submissions.map((sub) => {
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
  );
}
