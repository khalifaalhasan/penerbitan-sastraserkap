"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../../contexts/auth-context";
import {
  Shield,
  User as UserIcon,
  X,
  LogOut,
  Settings,
  ExternalLink,
} from "@repo/ui/icons";
import { Badge } from "@repo/ui/badge";
import { ADMIN_NAV_ITEMS, WRITER_NAV_ITEMS } from "../../constants/navigation.constants";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { activeRole, logout } = useAuth();

  const navItems = activeRole === "ADMIN" ? ADMIN_NAV_ITEMS : WRITER_NAV_ITEMS;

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
                Peran Akses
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
              <React.Fragment key={item.href}>
              {item.section && (
                <p className="px-3.5 pt-4 text-[10px] font-bold uppercase tracking-widest text-[#888888]">
                  {item.section}
                </p>
              )}
              <Link
                // Tiap prefetch memicu cek sesi ke API lewat middleware.
                prefetch={false}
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
              </React.Fragment>
            );
          })}
        </nav>

        {/* Bottom Panel */}
        <div className="border-t-2 border-[#262626] p-4 space-y-2 bg-[#0a0a0a]">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center justify-center gap-2 rounded-xs border-2 border-[#2a2a2a] bg-[#141414] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#aaaaaa] hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Lihat Situs</span>
          </Link>

          <Link
            href="/dashboard/profile"
            onClick={onClose}
            className="flex items-center justify-center gap-2 rounded-xs border-2 border-[#2a2a2a] bg-[#141414] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#aaaaaa] hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Pengaturan Akun</span>
          </Link>

          <button
            onClick={logout}
            type="button"
            className="w-full flex items-center justify-center gap-2 rounded-xs border-2 border-[#333333] bg-[#161616] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#ff5555] transition-all hover:border-[#ff5555] hover:bg-[#ff5555]/10 hover:text-[#ff7777]"
            title="Keluar dari sesi ini"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>
    </>
  );
}
