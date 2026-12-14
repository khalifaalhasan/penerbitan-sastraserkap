"use client";

import React, { useState } from "react";
import { UserPlus, CheckCircle2, AlertCircle, Loader2 } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { authService } from "@/services/auth-service";

export function CreateWriterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setErrorMessage("Nama penulis wajib diisi.");
      return;
    }

    if (!trimmedEmail) {
      setErrorMessage("Email penulis wajib diisi.");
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
      setErrorMessage("Kata sandi minimal 8 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      // POST /api/auth/admin/create-user
      const createdUser = await authService.createWriterUser({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role: "USER",
      });

      setSuccessMessage(
        `Akun penulis "${createdUser.name}" (${createdUser.email}) berhasil dibuat! Penulis kini dapat login ke dapur redaksi.`
      );
      setName("");
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal membuat akun penulis. Pastikan sesi admin Anda masih aktif."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 shadow-[4px_4px_0px_#1f1f1f] space-y-5 font-sans">
      <div className="border-b border-[#242424] pb-4">
        <div className="flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-[#ccff00]" />
          <h3 className="font-serif italic font-bold text-lg text-white">
            Buat Akun Penulis Baru (Admin Only)
          </h3>
        </div>
        <p className="mt-1 text-xs text-[#888888]">
          Karena registrasi publik dinonaktifkan, akun penulis baru didaftarkan secara resmi oleh dewan redaksi.
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xs border-2 border-[#ccff00] bg-[#ccff00]/10 p-3.5 text-xs text-white">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ccff00]" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xs border-2 border-[#ff3333] bg-[#ff3333]/10 p-3.5 text-xs text-[#ff5555]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="writer-name"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            NAMA PENULIS
          </label>
          <Input
            id="writer-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            placeholder="Nama lengkap penulis..."
            className="w-full"
          />
        </div>

        <div>
          <label
            htmlFor="writer-email"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            ALAMAT EMAIL RESMI PENULIS
          </label>
          <Input
            id="writer-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            placeholder="penulis@serkap.local"
            className="w-full"
          />
        </div>

        <div>
          <label
            htmlFor="writer-password"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            KATA SANDI AWAL (MIN. 8 KARAKTER)
          </label>
          <Input
            id="writer-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            placeholder="••••••••"
            className="w-full"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="gap-2 text-xs shadow-[3px_3px_0px_#ffffff] disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Mendaftarkan Penulis...
              </>
            ) : (
              "Buat Akun Penulis"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

