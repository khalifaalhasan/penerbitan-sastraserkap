import React from "react";
import type { Submission } from "@/types";
import { Tag, FileText, BookOpen, Hash } from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";

interface SubmissionDetailOverviewProps {
  submission: Submission;
}

export function SubmissionDetailOverview({
  submission,
}: SubmissionDetailOverviewProps) {
  return (
    <div className="space-y-6">
      {/* Synopsis / Description — Paper Editorial Style */}
      <div className="rounded-xs border-2 border-[#d5cec2] bg-[#f0ede6] p-6 text-[#111111] shadow-[4px_4px_0px_#181818]">
        <div className="flex items-center justify-between border-b border-[#d5cec2] pb-3 mb-4">
          <h2 className="font-serif italic font-black text-lg text-[#111111] tracking-tight">
            Sinopsis & Deskripsi Karya.
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#777777] font-sans">
            Lembar Kurasi Cetak
          </span>
        </div>
        <p className="font-serif text-sm sm:text-base leading-relaxed text-[#1a1a1a] whitespace-pre-line">
          {submission.description}
        </p>
      </div>

      {/* Metadata Spesifik (ERD SastraDetail / PuisiDetail) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Spesifikasi Teknis Karya
          </CardTitle>
          <CardDescription>
            Informasi detail format naskah berdasarkan entitas data kurasi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 text-xs">
            {submission.type === "SASTRA" && submission.sastraDetail && (
              <>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" /> Genre Sastra
                  </span>
                  <p className="font-semibold text-sm text-foreground">
                    {submission.sastraDetail.genre}
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" /> Estimasi Halaman
                  </span>
                  <p className="font-semibold text-sm text-foreground">
                    {submission.sastraDetail.pageCount} Halaman
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" /> Bahasa Pengantar
                  </span>
                  <p className="font-semibold text-sm text-foreground">
                    {submission.sastraDetail.language || "Indonesia"}
                  </p>
                </div>
                {submission.sastraDetail.isbn && (
                  <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Hash className="h-3.5 w-3.5" /> Alokasi ISBN
                    </span>
                    <p className="font-semibold text-sm text-foreground">
                      {submission.sastraDetail.isbn}
                    </p>
                  </div>
                )}
              </>
            )}

            {submission.type === "PUISI" && submission.puisiDetail && (
              <>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" /> Tema Puisi
                  </span>
                  <p className="font-semibold text-sm text-foreground">
                    {submission.puisiDetail.theme}
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Hash className="h-3.5 w-3.5" /> Jumlah Bait (Stanza)
                  </span>
                  <p className="font-semibold text-sm text-foreground">
                    {submission.puisiDetail.stanzaCount || 0} Bait
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-3 space-y-1">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" /> Estimasi Kata
                  </span>
                  <p className="font-semibold text-sm text-foreground">
                    {submission.puisiDetail.wordCount || 0} Kata
                  </p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Profil Penulis & Kontak */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Profil & Kontak Penulis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-foreground">
                {submission.authorName}
              </span>
              <span className="text-muted-foreground font-mono">
                {submission.authorEmail}
              </span>
            </div>
            {submission.authorBio && (
              <>
                <p className="text-muted-foreground leading-relaxed">
                  {submission.authorBio.bio}
                </p>
                <div className="flex items-center gap-4 pt-1 text-muted-foreground">
                  <span>
                    Nama Pena: <strong>{submission.authorBio.penName}</strong>
                  </span>
                  <span>
                    No. Kontak: <strong>{submission.authorBio.phone}</strong>
                  </span>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
