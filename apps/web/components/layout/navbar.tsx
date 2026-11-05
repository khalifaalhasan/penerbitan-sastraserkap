"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "../../contexts/auth-context";
import {
  Menu,
  Shield,
  User as UserIcon,
  ChevronsUpDown,
  Settings,
  LogOut,
} from "@repo/ui/icons";
import { Badge } from "@repo/ui/badge";

interface NavbarProps {
  onOpenSidebar: () => void;
}

export function Navbar({ onOpenSidebar }: NavbarProps) {
  const { currentUser, activeRole, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  if (!currentUser) return null;

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b-2 border-[#262626] bg-[#0a0a0a] px-4 sm:px-6">
      {/* Left: Mobile Trigger & Context */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="rounded-xs border border-[#333333] p-2 text-[#888888] hover:border-[#ccff00] hover:text-[#ccff00] md:hidden"
          aria-label="Buka menu navigasi"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:block">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#777777] font-sans">
            Sistem Penerbitan Sastra & Puisi
          </p>
          <p className="font-serif italic text-sm font-bold text-white tracking-tight">
            {activeRole === "ADMIN"
              ? "Meja Kurasi & Dewan Redaksi Editorial"
              : "Bilik Mandiri Pengajuan Naskah"}
          </p>
        </div>
      </div>

      {/* Right: Role Indicator & User Account Menu */}
      <div className="flex items-center gap-3">
        {/* Role Pill Indicator */}
        <div className="flex items-center gap-1.5 rounded-xs border-2 border-[#2b2b2b] bg-[#141414] px-3 py-1.5 shadow-[2px_2px_0px_rgba(0,0,0,0.8)]">
          {activeRole === "ADMIN" ? (
            <Shield className="h-3.5 w-3.5 text-[#ccff00]" />
          ) : (
            <UserIcon className="h-3.5 w-3.5 text-[#ccff00]" />
          )}
          <span className="text-[11px] font-black uppercase tracking-wider text-white">
            {activeRole === "ADMIN" ? "Editor Redaksi" : "Penulis"}
          </span>
        </div>

        {/* User Account Menu Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2.5 rounded-xs border-2 border-[#333333] bg-[#141414] px-3 py-1.5 text-left text-xs font-bold transition-all hover:border-[#ccff00]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#ccff00] text-[#0a0a0a] font-black text-xs uppercase">
              {currentUser.name ? currentUser.name.charAt(0) : "U"}
            </div>
            <div className="hidden lg:block text-left">
              <p className="font-bold text-white text-xs leading-none">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-[#777777] font-mono mt-0.5">
                {currentUser.email}
              </p>
            </div>
            <ChevronsUpDown className="h-3.5 w-3.5 text-[#777777]" />
          </button>

          {userDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setUserDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 z-50 w-64 rounded-xs border-2 border-[#333333] bg-[#141414] p-2 text-[#f4f4f0] shadow-[6px_6px_0px_rgba(0,0,0,0.9)]">
                <div className="px-3 py-2 border-b border-[#262626] mb-2">
                  <p className="text-white text-xs font-bold truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-[#777777] font-mono truncate">
                    {currentUser.email}
                  </p>
                  <div className="mt-1.5">
                    <Badge
                      variant={activeRole === "ADMIN" ? "default" : "secondary"}
                      className="text-[9px] px-1.5 py-0"
                    >
                      {activeRole === "ADMIN" ? "ADMIN" : "USER (PENULIS)"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-1">
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs rounded-xs text-[#cccccc] hover:bg-[#1f1f1f] hover:text-[#ccff00] transition-colors"
                  >
                    <Settings className="h-4 w-4 text-[#888888]" />
                    <span>Pengaturan Profil</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs rounded-xs text-[#ff5555] hover:bg-[#2a1111] hover:text-[#ff7777] transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Keluar (Logout)</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
