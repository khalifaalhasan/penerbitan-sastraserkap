"use client";

import React, { useState } from "react";
import { useAuth } from "../../contexts/auth-context";
import {
  Menu,
  Shield,
  User as UserIcon,
  ChevronsUpDown,
  Check,
} from "@repo/ui/icons";
import { Badge } from "@repo/ui/badge";

interface NavbarProps {
  onOpenSidebar: () => void;
}

export function Navbar({ onOpenSidebar }: NavbarProps) {
  const { currentUser, activeRole, setRole, setUser, allUsers } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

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
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#777777] font-sans">
            Sistem Manajemen Penerbitan Sastra & Puisi
          </p>
          <p className="font-serif italic text-base font-bold text-white tracking-tight">
            {activeRole === "ADMIN"
              ? "Meja Kurasi & Dewan Redaksi Editorial"
              : "Bilik Pengajuan Naskah Mandiri Penulis"}
          </p>
        </div>
      </div>

      {/* Right: Mock Role Switcher & Profile */}
      <div className="flex items-center gap-3">
        {/* Fast Role Pill Toggle — Serkap Brutalist Style */}
        <div className="flex items-center rounded-xs border-2 border-[#333333] bg-[#141414] p-1 shadow-[2px_2px_0px_rgba(0,0,0,0.8)]">
          <button
            type="button"
            onClick={() => setRole("ADMIN")}
            className={`flex items-center gap-1.5 rounded-xs px-2.5 py-1 text-[11px] font-black uppercase tracking-wider transition-all ${
              activeRole === "ADMIN"
                ? "border border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
                : "border border-transparent text-[#888888] hover:text-white"
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin Editor</span>
            <span className="sm:hidden">Admin</span>
          </button>
          <button
            type="button"
            onClick={() => setRole("USER")}
            className={`flex items-center gap-1.5 rounded-xs px-2.5 py-1 text-[11px] font-black uppercase tracking-wider transition-all ${
              activeRole === "USER"
                ? "border border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] shadow-[2px_2px_0px_#fff]"
                : "border border-transparent text-[#888888] hover:text-white"
            }`}
          >
            <UserIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Penulis (Writer)</span>
            <span className="sm:hidden">Penulis</span>
          </button>
        </div>

        {/* User Persona Selector Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2.5 rounded-xs border-2 border-[#333333] bg-[#141414] px-3 py-1.5 text-left text-xs font-bold transition-all hover:border-[#ccff00]"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-xs bg-[#ccff00] text-[#0a0a0a] font-black text-xs uppercase">
              {currentUser.name.charAt(0)}
            </div>
            <div className="hidden lg:block">
              <p className="font-bold text-white text-xs leading-none">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-[#777777] uppercase tracking-wider mt-0.5">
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
              <div className="absolute right-0 mt-2 z-50 w-72 rounded-xs border-2 border-[#333333] bg-[#141414] p-2 text-[#f4f4f0] shadow-[6px_6px_0px_rgba(0,0,0,0.9)]">
                <div className="px-2 py-1.5 text-[10px] font-black uppercase tracking-widest text-[#777777] border-b border-[#262626] mb-1">
                  Pilih Akun Persona Pengujian
                </div>
                <div className="space-y-1">
                  {allUsers.map((u) => {
                    const isSelected = u.id === currentUser.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setUser(u);
                          setUserDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-2.5 py-2 text-left text-xs rounded-xs border transition-all ${
                          isSelected
                            ? "border-[#ccff00] bg-[#1a1a1a] text-white font-bold"
                            : "border-transparent text-[#999999] hover:bg-[#1a1a1a] hover:text-white"
                        }`}
                      >
                        <div>
                          <p className="text-white text-xs">{u.name}</p>
                          <p className="text-[10px] text-[#777777] font-mono">
                            {u.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge
                            variant={u.role === "ADMIN" ? "default" : "secondary"}
                            className="text-[9px] px-1.5 py-0"
                          >
                            {u.role}
                          </Badge>
                          {isSelected && <Check className="h-3.5 w-3.5 text-[#ccff00]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
