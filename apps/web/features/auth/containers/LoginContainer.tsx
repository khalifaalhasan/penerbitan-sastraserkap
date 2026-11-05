"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { AlertCircle, Lock, Mail, ArrowRight, Loader2 } from "@repo/ui/icons";

export function LoginContainer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";

  const { login, currentUser, isAuthenticated, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Jika pengguna sudah memiliki session valid, langsung alihkan ke dashboard sesuai peran
  useEffect(() => {
    if (!isLoading && isAuthenticated && currentUser) {
      router.replace(nextUrl);
    }
  }, [isLoading, isAuthenticated, currentUser, nextUrl, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validasi form awal
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Alamat email wajib diisi.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Format email tidak valid.");
      return;
    }

    if (!password) {
      setErrorMessage("Kata sandi wajib diisi.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Kata sandi minimal 8 karakter sesuai standar keamanan.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(trimmedEmail, password);
      router.push(nextUrl);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal masuk. Periksa kembali email dan kata sandi Anda."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0a0a] p-4 font-sans text-white">
      <div className="w-full max-w-md border-2 border-[#333333] bg-[#111111] p-8 shadow-[8px_8px_0px_#1e1e1e]">
        {/* Logo Sastra Serkap & Teks Subtitle */}
        <div className="text-center mb-8">
          <h1 className="font-serif italic text-4xl font-black text-white tracking-tight">
            sastra serkap.
          </h1>
          <p className="text-[#888888] uppercase tracking-widest text-xs mt-2 font-sans font-bold">
            DAPUR REDAKSI & PORTAL PENULIS
          </p>
        </div>

        {/* Error Feedback */}
        {errorMessage && (
          <div className="mb-6 flex items-start gap-3 rounded-xs border-2 border-[#ff3333] bg-[#ff3333]/10 p-3.5 text-xs text-[#ff5555]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{errorMessage}</span>
          </div>
        )}

        {/* Form Login Nyata Terintegrasi Better Auth */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs uppercase font-bold text-[#888888] mb-2 font-sans tracking-wider"
            >
              EMAIL TERDAFTAR
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#666666]" />
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="w-full border-2 border-[#333333] bg-[#1a1a1a] p-3.5 pl-10 text-white font-sans text-sm focus:border-[#ccff00] focus:outline-none transition-colors disabled:opacity-50"
                placeholder="penulis@example.com"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs uppercase font-bold text-[#888888] mb-2 font-sans tracking-wider"
            >
              KATA SANDI
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#666666]" />
              <input
                id="login-password"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="w-full border-2 border-[#333333] bg-[#1a1a1a] p-3.5 pl-10 text-white font-sans text-sm focus:border-[#ccff00] focus:outline-none transition-colors disabled:opacity-50"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-[#ccff00] text-[#0a0a0a] font-sans font-black uppercase py-3.5 text-center text-sm tracking-wider shadow-[4px_4px_0px_#ffffff] hover:shadow-[5px_5px_0px_#ffffff] hover:-translate-y-0.5 hover:-translate-x-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  MEMVERIFIKASI SESI...
                </>
              ) : (
                <>
                  MASUK KE DAPUR
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Tautan Kembali ke Beranda / Publik */}
        <div className="mt-8 pt-6 border-t border-[#222222] text-center">
          <Link
            href="/"
            className="text-xs text-[#888888] hover:text-[#ccff00] font-sans font-semibold tracking-wider uppercase transition-colors"
          >
            ← Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    </main>
  );
}
