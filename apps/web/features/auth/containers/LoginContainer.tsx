"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

export function LoginContainer() {
  const router = useRouter();
  const { setRole } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLoginAdmin = () => {
    setRole("ADMIN");
    router.push("/dashboard");
  };

  const handleLoginPenulis = () => {
    setRole("USER");
    router.push("/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0a0a] p-4 font-sans text-white">
      <div className="w-full max-w-md border-2 border-[#333333] bg-[#111111] p-8 shadow-[8px_8px_0px_#1e1e1e]">
        {/* 1. Logo Sastra Serkap & 2. Teks DAPUR REDAKSI */}
        <div className="text-center mb-8">
          <h1 className="font-serif italic text-4xl font-black text-white tracking-tight">
            sastra serkap.
          </h1>
          <p className="text-[#888888] uppercase tracking-widest text-xs mt-2 font-sans font-bold">
            DAPUR REDAKSI
          </p>
        </div>

        {/* Form Input Statis */}
        <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
          {/* 3. Input email */}
          <div>
            <label className="block text-xs uppercase font-bold text-[#888888] mb-2 font-sans tracking-wider">
              EMAIL REDAKSI
            </label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 border-[#333333] bg-[#1a1a1a] p-3.5 text-white font-sans text-sm focus:border-[#ccff00] focus:outline-none transition-colors"
              placeholder="editor@sastraserkap.id"
            />
          </div>

          {/* 4. Input sandi */}
          <div>
            <label className="block text-xs uppercase font-bold text-[#888888] mb-2 font-sans tracking-wider">
              SANDI
            </label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-[#333333] bg-[#1a1a1a] p-3.5 text-white font-sans text-sm focus:border-[#ccff00] focus:outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          {/* 5. Tombol MASUK KE DAPUR (Statis / Siap Integrasi) */}
          <div className="pt-2 space-y-3">
            {/* Disini: Hubungkan form login dengan client Better Auth (signIn.email) saat endpoint auth dikonfirmasi */}
            <button
              type="button"
              className="w-full bg-[#ccff00] text-[#0a0a0a] font-sans font-black uppercase py-3.5 text-center text-sm tracking-wider shadow-[4px_4px_0px_#ffffff] hover:shadow-[5px_5px_0px_#ffffff] hover:-translate-y-0.5 hover:-translate-x-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
            >
              MASUK KE DAPUR
            </button>

            {/* Data Dummy: Tombol simulasi role untuk memfasilitasi pengujian UI (Admin vs Penulis) tanpa server */}
            {/* 6. Tombol MASUK SEBAGAI ADMIN EDITOR */}
            <button
              type="button"
              onClick={handleLoginAdmin}
              className="w-full border-2 border-[#333333] bg-[#1a1a1a] text-white font-sans font-bold uppercase py-3.5 text-center text-xs sm:text-sm tracking-wider hover:border-[#ccff00] hover:text-[#ccff00] focus:border-[#ccff00] focus:text-[#ccff00] focus:outline-none transition-colors cursor-pointer"
            >
              MASUK SEBAGAI ADMIN EDITOR
            </button>

            {/* 7. Tombol MASUK SEBAGAI PENULIS */}
            <button
              type="button"
              onClick={handleLoginPenulis}
              className="w-full border-2 border-[#333333] bg-[#1a1a1a] text-white font-sans font-bold uppercase py-3.5 text-center text-xs sm:text-sm tracking-wider hover:border-[#ccff00] hover:text-[#ccff00] focus:border-[#ccff00] focus:text-[#ccff00] focus:outline-none transition-colors cursor-pointer"
            >
              MASUK SEBAGAI PENULIS
            </button>
          </div>
        </form>

        {/* 8. Tautan KEMBALI KE HALAMAN UTAMA */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#777777] hover:text-[#ccff00] uppercase tracking-widest transition-colors font-sans font-bold"
          >
            ← KEMBALI KE HALAMAN UTAMA
          </Link>
        </div>
      </div>
    </main>
  );
}
