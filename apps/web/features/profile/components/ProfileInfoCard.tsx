"use client";

import React, { useState } from "react";
import type { User } from "@/types";
import { Shield, User as UserIcon, CheckCircle2, AlertCircle, LogOut, KeyRound, Calendar, Mail, Fingerprint } from "@repo/ui/icons";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { formatDate } from "@/utils/formatters";

interface ProfileInfoCardProps {
  user: User;
  onLogout: () => void;
}

export function ProfileInfoCard({ user, onLogout }: ProfileInfoCardProps) {
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isAdmin = user.role === "ADMIN";

  return (
    <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#111111] p-6 shadow-[4px_4px_0px_#1f1f1f] space-y-6 font-sans">
      {/* Header Info Avatar & Name */}
      <div className="flex items-start justify-between gap-4 border-b border-[#242424] pb-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xs bg-[#ccff00] text-[#0a0a0a] font-serif italic text-2xl font-black">
            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div>
            <h2 className="font-serif italic text-xl font-bold text-white tracking-tight">
              {user.name}
            </h2>
            <p className="text-xs text-[#888888] font-mono mt-0.5">{user.email}</p>
          </div>
        </div>
        <Badge variant={isAdmin ? "default" : "secondary"} className="text-xs">
          {isAdmin ? "Admin Editor" : "Penulis"}
        </Badge>
      </div>

      {/* Account Details List */}
      <div className="space-y-3.5 text-xs">
        <div className="flex items-center justify-between py-1.5 border-b border-[#1c1c1c]">
          <div className="flex items-center gap-2 text-[#888888]">
            <Shield className="h-3.5 w-3.5 text-[#ccff00]" />
            <span>Peran Otorisasi</span>
          </div>
          <span className="font-bold text-white uppercase">{user.role}</span>
        </div>

        <div className="flex items-center justify-between py-1.5 border-b border-[#1c1c1c]">
          <div className="flex items-center gap-2 text-[#888888]">
            <Mail className="h-3.5 w-3.5 text-[#ccff00]" />
            <span>Status Verifikasi Email</span>
          </div>
          <div className="flex items-center gap-1.5">
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1 text-[#ccff00] font-bold">
                <CheckCircle2 className="h-3 w-3" />
                Terverifikasi
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#ffaa00] font-bold">
                <AlertCircle className="h-3 w-3" />
                Belum Terverifikasi
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between py-1.5 border-b border-[#1c1c1c]">
          <div className="flex items-center gap-2 text-[#888888]">
            <Fingerprint className="h-3.5 w-3.5 text-[#ccff00]" />
            <span>ID Pengguna (UUID)</span>
          </div>
          <span className="font-mono text-[11px] text-[#aaaaaa] truncate max-w-[180px]" title={user.id}>
            {user.id}
          </span>
        </div>

        {user.createdAt && (
          <div className="flex items-center justify-between py-1.5 border-b border-[#1c1c1c]">
            <div className="flex items-center gap-2 text-[#888888]">
              <Calendar className="h-3.5 w-3.5 text-[#ccff00]" />
              <span>Terdaftar Sejak</span>
            </div>
            <span className="text-[#aaaaaa]">{formatDate(user.createdAt)}</span>
          </div>
        )}
      </div>

      {/* Role-specific privileges info banner */}
      <div className="rounded-xs border border-[#2b2b2b] bg-[#161616] p-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-white mb-1.5">
          {isAdmin ? (
            <Shield className="h-4 w-4 text-[#ccff00]" />
          ) : (
            <UserIcon className="h-4 w-4 text-[#ccff00]" />
          )}
          <span>{isAdmin ? "Wewenang Editor Redaksi" : "Wewenang Penulis Mandiri"}</span>
        </div>
        <p className="text-[#888888] leading-relaxed">
          {isAdmin
            ? "Akun Anda memiliki hak kurasi penuh: mereview naskah yang masuk, menyetujui penerbitan, meminta revisi kepada penulis, dan mempublikasikan katalog."
            : "Akun Anda berhak mengajukan naskah karya sastra atau antologi puisi baru, melihat riwayat telaah kurasi, dan mengunggah berkas revisi."}
        </p>
      </div>

      {/* Logout Action */}
      <div className="pt-2">
        {confirmLogout ? (
          <div className="rounded-xs border-2 border-[#ff3333] bg-[#ff3333]/10 p-3 space-y-2">
            <p className="text-xs font-bold text-[#ff5555]">
              Yakin ingin mengakhiri sesi dan keluar?
            </p>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={onLogout}
                className="flex-1 text-xs"
              >
                Ya, Keluar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmLogout(false)}
                className="flex-1 text-xs border-2 border-[#333333]"
              >
                Batal
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmLogout(true)}
            className="w-full gap-2 text-xs border-2 border-[#ff3333]/40 text-[#ff5555] hover:border-[#ff3333] hover:bg-[#ff3333]/10 hover:text-[#ff7777]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar dari Akun (Logout)
          </Button>
        )}
      </div>
    </div>
  );
}

