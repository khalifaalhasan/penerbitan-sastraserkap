"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/auth-context";
import { ArrowLeft, Shield, User, Info } from "@repo/ui/icons";

export default function LoginPage() {
  const router = useRouter();
  const { setRole } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Static mock visual transition to dashboard
    setRole("ADMIN");
    router.push("/dashboard");
  };

  const handleQuickEnter = (role: "ADMIN" | "USER") => {
    setRole(role);
    router.push("/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0a0a] p-4 font-sans text-white">
      <div className="w-full max-w-md border-2 border-[#333333] bg-[#111111] p-8 shadow-[10px_10px_0px_rgba(255,255,255,0.05)]">
        {/* Header / Logo */}
        <div className="text-center mb-6">
          <h1 className="font-serif italic text-4xl font-black text-white tracking-tight">
            sastra serkap.
          </h1>
          <p className="text-[#888888] uppercase tracking-widest text-xs mt-2 font-sans font-bold">
            Dapur Redaksi
          </p>
        </div>

        {/* Static Visual Disclaimer Banner */}
        <div className="mb-6 rounded-xs border border-[#333333] bg-[#1a1a1a] p-3 text-xs text-[#888888] leading-relaxed">
          <div className="flex items-center gap-1.5 font-bold uppercase text-[#ccff00] text-[10px] tracking-wider mb-1">
            <Info className="h-3.5 w-3.5" />
            Referensi Visual Statis Client
          </div>
          <p className="text-[11px] text-[#aaaaaa]">
            Tampilan ini merupakan representasi desain visual statis sesuai arahan client. Backend autentikasi (Better Auth) dikerjakan secara paralel oleh tim backend.
          </p>
        </div>

        {/* Visual Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase font-bold text-[#888888] mb-2 font-sans tracking-wider">
              Username Redaksi / Email
            </label>
            <input
              type="text"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border-2 border-[#333333] bg-[#1a1a1a] p-3.5 text-white font-sans text-sm focus:border-[#ccff00] focus:outline-none transition-colors"
              placeholder="Masukkan username atau email"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-[#888888] mb-2 font-sans tracking-wider">
              Kata Sandi
            </label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-[#333333] bg-[#1a1a1a] p-3.5 text-white font-sans text-sm focus:border-[#ccff00] focus:outline-none transition-colors"
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#ccff00] text-[#0a0a0a] font-sans font-black uppercase py-3.5 text-center text-sm tracking-wider shadow-[4px_4px_0px_#ffffff] hover:shadow-[6px_6px_0px_#ffffff] hover:-translate-y-0.5 hover:-translate-x-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none transition-all cursor-pointer"
          >
            Masuk ke Dapur
          </button>
        </form>

        {/* Quick Testing Actions */}
        <div className="mt-6 pt-5 border-t border-[#262626] space-y-2">
          <p className="text-[10px] uppercase font-bold tracking-wider text-[#666666] text-center">
            Pintasan Pengujian Dashboard (Mock Role):
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickEnter("ADMIN")}
              className="flex items-center justify-center gap-1.5 border border-[#333333] bg-[#181818] py-2 px-2 text-[11px] font-bold uppercase tracking-wider text-[#ccff00] hover:border-[#ccff00] transition-colors"
            >
              <Shield className="h-3 w-3" />
              Mode Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickEnter("USER")}
              className="flex items-center justify-center gap-1.5 border border-[#333333] bg-[#181818] py-2 px-2 text-[11px] font-bold uppercase tracking-wider text-[#ffffff] hover:border-[#ffffff] transition-colors"
            >
              <User className="h-3 w-3" />
              Mode Penulis
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-[#777777] hover:text-[#ccff00] uppercase tracking-widest transition-colors font-sans font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Langsung ke Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
