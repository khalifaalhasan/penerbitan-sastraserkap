import React from "react";
import type { SubmissionType } from "@/types";
import { BookOpen, Feather } from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";

interface NewSubmissionTypeSelectorProps {
  type: SubmissionType;
  onTypeChange: (type: SubmissionType) => void;
}

export function NewSubmissionTypeSelector({
  type,
  onTypeChange,
}: NewSubmissionTypeSelectorProps) {
  return (
    <Card className="border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.6)]">
      <CardHeader className="pb-3 border-b border-[#222222]">
        <CardTitle className="font-serif text-lg font-bold text-white tracking-wide">
          1. Kategori Jenis Karya
        </CardTitle>
        <CardDescription className="text-xs text-[#888888]">
          Tentukan jenis karya sastra yang ingin Anda ajukan.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onTypeChange("SASTRA")}
            className={`flex items-start gap-4 rounded-xs border-2 p-4 text-left transition-all ${
              type === "SASTRA"
                ? "border-[#ccff00] bg-[#161616] shadow-[4px_4px_0px_#ccff00]"
                : "border-[#2b2b2b] bg-[#0f0f0f] hover:border-[#444444]"
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xs font-bold ${
                type === "SASTRA"
                  ? "bg-[#ccff00] text-[#0a0a0a]"
                  : "bg-[#222222] text-[#888888]"
              }`}
            >
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p
                className={`font-mono text-sm font-bold uppercase tracking-wider ${
                  type === "SASTRA" ? "text-white" : "text-[#cccccc]"
                }`}
              >
                Prosa / Sastra
              </p>
              <p className="mt-1 text-xs text-[#888888] leading-relaxed">
                Untuk novel, roman sejarah, antologi cerita pendek, dan novelet.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onTypeChange("PUISI")}
            className={`flex items-start gap-4 rounded-xs border-2 p-4 text-left transition-all ${
              type === "PUISI"
                ? "border-[#ccff00] bg-[#161616] shadow-[4px_4px_0px_#ccff00]"
                : "border-[#2b2b2b] bg-[#0f0f0f] hover:border-[#444444]"
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xs font-bold ${
                type === "PUISI"
                  ? "bg-[#ccff00] text-[#0a0a0a]"
                  : "bg-[#222222] text-[#888888]"
              }`}
            >
              <Feather className="h-5 w-5" />
            </div>
            <div>
              <p
                className={`font-mono text-sm font-bold uppercase tracking-wider ${
                  type === "PUISI" ? "text-white" : "text-[#cccccc]"
                }`}
              >
                Kumpulan Puisi
              </p>
              <p className="mt-1 text-xs text-[#888888] leading-relaxed">
                Untuk antologi puisi tunggal atau himpunan bait sajak tematik.
              </p>
            </div>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
