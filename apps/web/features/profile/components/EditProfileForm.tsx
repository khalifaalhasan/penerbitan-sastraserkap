"use client";

import React, { useState, useEffect } from "react";
import type { User } from "@/types";
import { User as UserIcon, CheckCircle2, AlertCircle, Loader2 } from "@repo/ui/icons";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";

interface EditProfileFormProps {
  user: User;
  onUpdateName: (name: string) => Promise<void>;
}

export function EditProfileForm({ user, onUpdateName }: EditProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setName(user.name);
  }, [user.name]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMessage("Nama tampilan tidak boleh kosong.");
      return;
    }

    if (trimmed.length < 2) {
      setErrorMessage("Nama tampilan minimal 2 karakter.");
      return;
    }

    if (trimmed === user.name) {
      setErrorMessage("Nama tampilan tidak mengalami perubahan.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onUpdateName(trimmed);
      setSuccessMessage("Nama tampilan berhasil diperbarui.");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Gagal memperbarui profil. Silakan coba beberapa saat lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 shadow-[4px_4px_0px_#1f1f1f] space-y-5 font-sans">
      <div className="border-b border-[#242424] pb-4">
        <div className="flex items-center gap-2">
          <UserIcon className="h-4 w-4 text-[#ccff00]" />
          <h3 className="font-serif italic font-bold text-lg text-white">
            Perbarui Nama Tampilan
          </h3>
        </div>
        <p className="mt-1 text-xs text-[#888888]">
          Nama tampilan yang digunakan pada tanda tangan kurasi editorial atau kartu naskah karya.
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
            htmlFor="profile-name"
            className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider"
          >
            NAMA LENGKAP / NAMA PENA
          </label>
          <Input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            placeholder="Masukkan nama tampilan..."
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-xs uppercase font-bold text-[#888888] mb-1.5 tracking-wider">
            ALAMAT EMAIL (PERMANEN)
          </label>
          <Input
            type="email"
            value={user.email}
            disabled
            className="w-full opacity-60 cursor-not-allowed bg-[#181818]"
          />
          <p className="mt-1 text-[11px] text-[#666666]">
            Alamat email terikat pada sistem autentikasi Better Auth dan tidak dapat diubah secara mandiri.
          </p>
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
                Menyimpan...
              </>
            ) : (
              "Simpan Perubahan Nama"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

