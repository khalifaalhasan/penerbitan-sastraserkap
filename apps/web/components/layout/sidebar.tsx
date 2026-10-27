"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../../contexts/auth-context";
import {
  LayoutDashboard,
  Files,
  BookMarked,
  Plus,
  RotateCcw,
  Shield,
  User as UserIcon,
  X,
  ExternalLink,
} from "@repo/ui/icons";
import { Badge } from "@repo/ui/badge";
import { submissionService } from "../../services/submission-service";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { activeRole, currentUser } = useAuth();

  const adminNavItems = [
    {
      title: "Ringkasan Editorial",
      href: "/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Semua Naskah Masuk",
      href: "/dashboard/submissions",
      icon: Files,
      exact: false,
    },
    {
      title: "Katalog Terbit Publik",
      href: "/dashboard/katalog",
      icon: BookMarked,
      exact: false,
    },
  ];

  const userNavItems = [
    {
      title: "Beranda Penulis",
      href: "/dashboard",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Naskah Saya",
      href: "/dashboard/submissions",
      icon: Files,
      exact: false,
    },
    {
      title: "Ajukan Naskah Baru",
      href: "/dashboard/submissions/new",
      icon: Plus,
      exact: true,
    },
    {
      title: "Katalog Terbit",
      href: "/dashboard/katalog",
      icon: BookMarked,
      exact: false,
    },
  ];

  const navItems = activeRole === "ADMIN" ? adminNavItems : userNavItems;

  const handleResetData = () => {
    if (confirm("Reset seluruh data mock kembali ke kondisi awal?")) {
      submissionService.resetToInitialMock();
      window.location.reload();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 md:hidden backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r-2 border-[#262626] bg-[#0d0d0d] text-[#f4f4f0] transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header — Iconic Serkap Style */}
        <div className="flex h-20 items-center justify-between border-b-2 border-[#262626] px-6 bg-[#0a0a0a]">
          <Link
            href="/dashboard"
            className="flex flex-col transition-opacity hover:opacity-90"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-serif italic text-2xl font-black text-white tracking-tight">
                sastra serkap.
              </span>
              <span className="h-2 w-2 rounded-full bg-[#ccff00] inline-block animate-pulse" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#888888] font-sans">
              Dapur Redaksi Editorial
            </span>
          </Link>
          <button
            onClick={onClose}
            className="rounded-xs border border-[#333] p-1.5 text-[#888] hover:border-[#ccff00] hover:text-[#ccff00] md:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Indicator Banner */}
        <div className="border-b-2 border-[#262626] bg-[#141414] px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {activeRole === "ADMIN" ? (
                <Shield className="h-4 w-4 text-[#ccff00]" />
              ) : (
                <UserIcon className="h-4 w-4 text-[#ccff00]" />
              )}
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#888888]">
                Mode Kerja
              </span>
            </div>
            <Badge variant={activeRole === "ADMIN" ? "default" : "secondary"}>
              {activeRole === "ADMIN" ? "Admin Editor" : "Penulis (User)"}
            </Badge>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 space-y-2 p-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-center gap-3 rounded-xs border-2 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  isActive
                    ? "border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] -translate-y-0.5"
                    : "border-transparent text-[#a0a0a0] hover:border-[#333333] hover:bg-[#161616] hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? "text-[#0a0a0a]" : "text-[#777777] group-hover:text-[#ccff00]"
                  }`}
                />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Panel */}
        <div className="border-t-2 border-[#262626] p-4 space-y-3 bg-[#0a0a0a]">
          <div className="rounded-xs border-2 border-[#2b2b2b] bg-[#141414] p-3 shadow-[2px_2px_0px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#888888]">
                Status Mock FE:
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-[#ccff00]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ccff00]" />
                Aktif (Offline)
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#777777] leading-relaxed">
              Penyimpanan lokal browser aktif. Siap disambungkan ke API NestJS.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleResetData}
              type="button"
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xs border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#999999] transition-all hover:border-[#ccff00] hover:text-[#ccff00]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Data
            </button>

            <Link
              href="/login"
              className="flex items-center justify-center rounded-xs border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#999999] transition-all hover:border-[#ccff00] hover:text-[#ccff00]"
              title="Lihat Referensi Login Statis"
            >
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
