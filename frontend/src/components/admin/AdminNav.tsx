"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// DAFTAR MENU ADMIN (Ditambah "Katalog Buku")
const navLinks = [
  { title: "Dashboard", url: "/admin" },
  { title: "Naskah Masuk", url: "/admin/naskah" },
  { title: "Kurasi Tulisan", url: "/admin/kurasi" },
  { title: "Katalog Terbit", url: "/admin/katalog" },
  { title: "Direktori Penutur", url: "/admin/penutur" },
  { title: "Bank Gambar", url: "/admin/galeri" },
  { title: "Arsip Edisi", url: "/admin/edisi" },
  { title: "Katalog Buku", url: "/admin/buku" }, // 👈 INI TAMBAHANNYA
  { title: "Kotak Surel", url: "/admin/surel" },
  { title: "Pengaturan", url: "/admin/pengaturan" },
];

export default function AdminNav({
  logoutButton,
}: {
  logoutButton: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Otomatis tutup menu jika rute berpindah
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Kunci scroll body saat menu mobile terbuka
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isOpen]);

  // Tutup menu otomatis jika layar dibesarkan ke ukuran desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* 1. TOPBAR UNTUK MOBILE */}
      <div className="flex lg:hidden justify-between items-center p-[15px_20px] bg-bg-panel border-b-2 border-[#333] sticky top-0 z-[90]">
        <div className="font-serif text-[1.4rem] font-black italic text-c-lime">
          sastra serkap.
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-c-lime text-[#111] font-mono text-[0.85rem] font-black p-[8px_12px] cursor-pointer border-[2px] border-[#111] shadow-[3px_3px_0px_#111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#111]"
        >
          MENU
        </button>
      </div>

      {/* 2. SIDEBAR (Desktop) & OVERLAY MENU (Mobile) */}
      <aside
        className={`fixed inset-0 h-[100dvh] bg-[#111] z-[100] flex flex-col transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 lg:w-[260px] lg:bg-bg-panel lg:border-r-2 lg:border-[#333] lg:fixed lg:top-0 lg:left-0`}
      >
        <div className="p-[30px_20px] border-b-2 border-dashed border-[#333] flex justify-between items-center lg:block lg:text-center bg-[#1a1a1a] lg:bg-transparent">
          <div>
            <Link
              href="/admin"
              className="font-serif text-[1.8rem] font-black italic text-c-lime leading-[1.1]"
            >
              sastra serkap.
            </Link>
            <span className="font-mono text-[0.8rem] text-[#888] mt-[5px] block uppercase">
              Dapur Redaksi
            </span>
          </div>

          {/* Tombol Tutup Khusus Mobile */}
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden bg-[#ff3333] border-2 border-[#f0ede6] text-white font-mono text-[0.85rem] p-[8px_12px] font-bold cursor-pointer shadow-[3px_3px_0px_#f0ede6] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#f0ede6]"
          >
            ✕
          </button>
        </div>

        <ul className="list-none py-[20px] flex-grow overflow-y-auto px-[15px] lg:px-0">
          {navLinks.map((item) => (
            <li key={item.title} className="mb-[10px] lg:mb-[5px]">
              <Link
                href={item.url}
                className="block lg:flex items-center p-[15px_25px] font-bold text-[1rem] lg:text-[0.95rem] uppercase tracking-[1px] transition-all border-[2px] border-[#333] lg:border-none lg:border-l-4 lg:border-transparent text-[#f0ede6] lg:text-[#aaa] hover:bg-black hover:text-[#f4f4f0] hover:border-c-lime focus:bg-black focus:text-[#f4f4f0] lg:focus:border-c-lime active:bg-black active:text-[#f4f4f0]"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>

        {/* 3. AREA TOMBOL LOGOUT (Menerima dari Layout Induk) */}
        <div className="p-[20px] border-t-2 border-dashed border-[#333] mt-auto">
          {logoutButton}
        </div>
      </aside>
    </>
  );
}