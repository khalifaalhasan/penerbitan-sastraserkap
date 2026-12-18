"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchBar from "@/features/public/components/SearchBar";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="fixed top-0 left-0 w-full z-[100] bg-[#f0ede6] border-b-[4px] border-[#111] shadow-[0px_4px_0px_#111]">
      {/* 
        PEMBUNGKUS DALAM 
        Padding kiri-kanan disesuaikan agar memberi ruang lebih luas untuk menu
      */}
      <div className="w-full max-w-[1366px] mx-auto flex justify-between items-center p-[10px_20px] lg:py-[12px] lg:px-[15px] xl:px-[25px]">
        {/* LOGO */}
        <Link
          href="/"
          className="flex items-center shrink-0"
          onClick={closeMenu}
        >
          <img
            src="/logoserkap.png"
            alt="Sastra Serkap"
            className="h-[55px] lg:h-[45px] xl:h-[55px] w-auto transition-transform duration-200 hover:-rotate-2 hover:scale-105"
          />
        </Link>

        {/* TOMBOL MOBILE MENU */}
        <button
          onClick={() => setIsOpen(true)}
          className="lg:hidden bg-[#ccff00] text-[#111] font-mono text-[0.85rem] font-black p-[10px_14px] cursor-pointer border-[2px] border-[#111] shadow-[4px_4px_0px_#111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#111]"
        >
          MENU
        </button>

        {/* NAVIGASI & MENU OVERLAY */}
        <nav
          className={`fixed inset-0 h-[100dvh] bg-[#111] text-[#f0ede6] z-[101] flex flex-col justify-start items-center pt-[80px] pb-[40px] px-[25px] overflow-y-auto ${isOpen ? "flex" : "hidden"} lg:static lg:h-auto lg:w-auto lg:bg-transparent lg:p-0 lg:flex lg:flex-row lg:overflow-visible lg:ml-auto`}
        >
          <button
            onClick={closeMenu}
            className="absolute top-[20px] right-[20px] bg-[#ff3333] border-2 border-[#f0ede6] text-white font-mono text-[0.85rem] p-[8px_12px] font-bold cursor-pointer lg:hidden shadow-[4px_4px_0px_#f0ede6] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#f0ede6]"
          >
            ✕ TUTUP
          </button>

          {/* 
            DAFTAR MENU 
            Jarak antar menu (gap) diperkecil agar tidak mendesak Search Bar
          */}
          <ul className="list-none flex flex-col lg:flex-row items-center gap-[15px] lg:gap-[4px] xl:gap-[12px] w-full max-w-[320px] lg:max-w-none m-0 p-0">
            {[
              {
                href: "/syair",
                title: "Syair",
                desc: "Puisi dan Sajak",
                hoverBg: "hover:bg-[#00ffff]",
              },
              {
                href: "/tuturan-panjang",
                title: "Tuturan Panjang",
                desc: "Cerpen, Resensi",
                hoverBg: "hover:bg-[#ccff00]",
              },
              {
                href: "/tutur-pandang",
                title: "Tutur Pandang",
                desc: "Esai, Opini",
                hoverBg: "hover:bg-[#ff3333]",
              },
              {
                href: "/dari-redaksi",
                title: "Dari Redaksi",
                desc: "Kabar & Kurasi",
                hoverBg: "hover:bg-[#cc99ff]",
              },
              {
                href: "/daftar-edisi",
                title: "Daftar Edisi",
                desc: "Arsip Cetak",
                hoverBg: "hover:bg-[#00ffff]",
              },
              {
                href: "/penutur",
                title: "Penutur",
                desc: "Daftar Penulis",
                hoverBg: "hover:bg-[#ccff00]",
              },
              // TAMBAHAN MENU BUKU
              {
                href: "/buku",
                title: "Buku",
                desc: "Katalog Penerbit",
                hoverBg: "hover:bg-[#ff9900]", 
              },
              {
                href: "/katalog",
                title: "Katalog",
                desc: "Karya Terbit",
                hoverBg: "hover:bg-[#cc99ff]",
              },
              {
                href: "/dashboard",
                title: "Akun",
                desc: "Dashboard Penulis",
                hoverBg: "hover:bg-[#ff3333]",
              },
            ].map((item) => (
              <li key={item.title} className="w-full lg:w-auto shrink-0">
                <Link
                  href={item.href}
                  // Ukuran font dan padding dipangkas agar rapi di desktop
                  className={`group block lg:inline-block text-center lg:text-left p-[12px_15px] lg:p-[4px_6px] xl:p-[6px_10px] no-underline transition-all duration-150 border-[2px] border-[#333] lg:border-2 lg:border-transparent text-[#f0ede6] lg:text-[#111] font-mono font-bold text-[1.15rem] lg:text-[0.75rem] xl:text-[0.9rem] ${item.hoverBg} hover:text-[#111] hover:border-[#f0ede6] lg:hover:border-[#111] hover:shadow-[4px_4px_0px_#f0ede6] lg:hover:shadow-[3px_3px_0px_#111] hover:-translate-y-[2px] whitespace-nowrap`}
                >
                  <span className="block">{item.title}</span>
                  <span className="block mt-[4px] text-[0.75rem] font-normal tracking-wide text-[#888] group-hover:text-[#333] lg:hidden">
                    {item.desc}
                  </span>
                </Link>
              </li>
            ))}

            {/* KOTAK PENCARIAN INTERAKTIF */}
            <li className="mt-[20px] lg:mt-0 lg:ml-[5px] xl:ml-[10px] w-full lg:w-auto flex justify-center shrink-0">
              <SearchBar />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}