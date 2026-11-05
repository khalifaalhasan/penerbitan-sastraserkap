"use client";

import React, { useState } from "react";
import { Lock, CheckCircle2, AlertCircle, Loader2 } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import type { ChangePasswordPayload } from "@/services/auth-service";

interface ChangePasswordFormProps {
  onChangePassword: (payload: ChangePasswordPayload) => Promise<void>;
}

export function ChangePasswordForm({ onChangePassword }: ChangePasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    // Form Validasi
    if (!currentPassword) {
      setErrorMessage("Kata sandi saat ini wajib diisi.");
      return;
    }

    if (!newPassword) {
      setErrorMessage("Kata sandi baru wajib diisi.");
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage("Kata sandi baru minimal 8 karakter sesuai aturan Better Auth.");
      return;
    }

    if (newPassword === currentPassword) {
      setErrorMessage("Kata sandi baru tidak boleh sama dengan kata sandi saat ini.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Panggil backend Better Auth via authService.changePassword
      // Catatan: Tidak melakukan simulasi sukses palsu. Hanya menampilkan sukses jika backend mengonfirmasi.
      await onChangePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });

      setSuccessMessage("Kata sandi berhasil diperbarui oleh sistem autentikasi.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal mengubah kata sandi. Pastikan kata sandi lama Anda benar."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 shadow-[4px_4px_0px_#1f1f1f] space-y-5 font-sans">
      <div className="border-b border-[#242424] pb-4">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#ccff00]" />
          <h3 className="font-serif italic font-bold text-lg text-white">
            Ubah Kata Sandi
          </h3>
        </div>
        <p className="mt-1 text-xs text-[#888888]">
          Gunakan minimal 8 karakter dengan kombinasi karakter yang kuat untuk menjaga keamanan sesi dapur redaksi.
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
            htmlFor="current-password"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            KATA SANDI SAAT INI
          </label>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            disabled={isSubmitting}
            placeholder="••••••••"
            className="w-full"
          />
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            KATA SANDI BARU (MIN. 8 KARAKTER)
          </label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isSubmitting}
            placeholder="••••••••"
            className="w-full"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            KONFIRMASI KATA SANDI BARU
          </label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isSubmitting}
            placeholder="••••••••"
            className="w-full"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            variant="outline"
            className="gap-2 text-xs border-2 border-[#333333] hover:border-[#ccff00] hover:text-[#ccff00] disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Memverifikasi & Mengubah...
              </>
            ) : (
              "Perbarui Kata Sandi"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

