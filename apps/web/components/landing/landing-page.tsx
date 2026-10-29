import React from "react";
import Link from "next/link";
import { Shield, User, ArrowRight, Sparkles, CheckCircle2, Lock } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";

/**
 * Komponen Landing Page Publik asli disimpan di sini agar tidak terhapus permanen
 * dan siap dipakai kembali jika rute landing publik diaktifkan lagi.
 */
export function PublicLandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f4f4f0] flex flex-col justify-between font-sans selection:bg-[#ccff00] selection:text-[#0a0a0a]">
      {/* Top Header */}
      <header className="border-b-2 border-[#262626] bg-[#0d0d0d] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif italic text-2xl font-black text-white tracking-tight">
              sastra serkap.
            </span>
            <span className="h-2 w-2 rounded-full bg-[#ccff00] inline-block" />
            <span className="hidden sm:inline-block ml-3 text-[11px] font-bold uppercase tracking-widest text-[#777777] border-l-2 border-[#333333] pl-3 font-sans">
              Penerbitan Sastra & Puisi
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Lock className="h-3 w-3" />
                Login Redaksi
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm" className="gap-1.5 text-xs shadow-[3px_3px_0px_#ffffff]">
                Buka Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 py-16 sm:py-24 text-center space-y-8 flex-1 flex flex-col justify-center">
        <div className="inline-flex items-center gap-2 rounded-xs border-2 border-[#333333] bg-[#141414] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#ccff00] mx-auto shadow-[2px_2px_0px_#222]">
          <Sparkles className="h-3.5 w-3.5 text-[#ccff00]" />
          Platform Editorial Sastra Mandiri & Transparan
        </div>

        <div className="space-y-4 max-w-3xl mx-auto">
          <h1 className="font-serif italic text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] text-white">
            Ruang Kurasi & Penerbitan Sastra Digital.
          </h1>
          <p className="text-base sm:text-lg text-[#aaaaaa] leading-relaxed max-w-2xl mx-auto font-sans">
            Menghubungkan penulis sastra dan dewan redaksi dalam satu dapur terpadu. Pengajuan mandiri, transparansi kurasi, dan publikasi otomatis karya sastra terpilih.
          </p>
        </div>

        {/* Dual Role Entry Cards — Serkap Brutalist Print Aesthetic */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto pt-6 text-left w-full">
          {/* Card Admin */}
          <div className="rounded-xs border-2 border-[#333333] bg-[#111111] p-6 shadow-[5px_5px_0px_rgba(255,255,255,0.06)] hover:border-[#ccff00] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xs bg-[#1a1a1a] border border-[#333333] text-[#ccff00]">
                  <Shield className="h-5 w-5" />
                </div>
                <Badge variant="default">Admin Editor</Badge>
              </div>
              <h2 className="text-xl font-serif italic font-bold text-white tracking-tight">
                Meja Kurasi Dewan Redaksi
              </h2>
              <p className="text-xs text-[#888888] leading-relaxed">
                Akses kurasi naskah masuk, telaah naskah, permintaan perbaikan beranotasi ke penulis, hingga persetujuan terbit otomatis ke katalog publik.
              </p>
            </div>
            <div className="pt-6">
              <Link href="/dashboard">
                <Button className="w-full gap-2">
                  Masuk Meja Editor
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Card Writer */}
          <div className="rounded-xs border-2 border-[#333333] bg-[#111111] p-6 shadow-[5px_5px_0px_rgba(255,255,255,0.06)] hover:border-[#ffffff] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xs bg-[#1a1a1a] border border-[#333333] text-white">
                  <User className="h-5 w-5" />
                </div>
                <Badge variant="secondary">Penulis (Writer)</Badge>
              </div>
              <h2 className="text-xl font-serif italic font-bold text-white tracking-tight">
                Ruang Pengajuan Penulis
              </h2>
              <p className="text-xs text-[#888888] leading-relaxed">
                Kirim manuskrip novel, cerpen, atau kumpulan puisi secara mandiri. Pantau tahapan kurasi redaksi dan unggah naskah revisi dengan cepat.
              </p>
            </div>
            <div className="pt-6">
              <Link href="/dashboard/submissions/new">
                <Button variant="outline" className="w-full gap-2 hover:border-[#ffffff] hover:text-white">
                  Ajukan Naskah Baru
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-10 text-xs text-[#888888] text-left max-w-3xl mx-auto w-full">
          <div className="flex items-start gap-2.5 border-l-2 border-[#2b2b2b] pl-3">
            <CheckCircle2 className="h-4 w-4 text-[#ccff00] shrink-0 mt-0.5" />
            <span>Alur terstruktur menggantikan pengiriman manual Gmail.</span>
          </div>
          <div className="flex items-start gap-2.5 border-l-2 border-[#2b2b2b] pl-3">
            <CheckCircle2 className="h-4 w-4 text-[#ccff00] shrink-0 mt-0.5" />
            <span>Karya disetujui otomatis terbit ke katalog publik Sastra Serkap.</span>
          </div>
          <div className="flex items-start gap-2.5 border-l-2 border-[#2b2b2b] pl-3">
            <CheckCircle2 className="h-4 w-4 text-[#ccff00] shrink-0 mt-0.5" />
            <span>Role switcher terintegrasi untuk pengujian UI Admin dan Penulis.</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-[#262626] py-6 text-center text-xs text-[#666666] bg-[#0a0a0a]">
        <p>&copy; 2026 Penerbitan Sastra Serkap. Seluruh hak cipta dilindungi undang-undang.</p>
      </footer>
    </div>
  );
}
