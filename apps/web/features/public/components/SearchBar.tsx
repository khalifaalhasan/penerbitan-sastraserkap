"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { searchKarya } from "@/features/public/actions/public";

export default function SearchBar() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Efek Debounce 300ms
  useEffect(() => {
    if (!keyword.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setIsOpen(true);
      const res = await searchKarya(keyword);
      if (res && res.success) {
        setResults(res.data || []);
      }
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Tutup dropdown kalau klik di luar
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatRubrik = (rubrik: string) => {
    return rubrik.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getUrl = (rubrik: string, slug: string) => {
    const rubrikPath = rubrik.toLowerCase().replace(/_/g, "-");
    return `/${rubrikPath}/${slug}`;
  };

  return (
    // 1. CONTAINER: Lebar penuh di mobile, auto di laptop
    <div className="relative w-full lg:w-auto" ref={containerRef}>
      {/* 2. KOTAK INPUT: Perbaikan Border & Shadow Responsif */}
      <div className="flex w-full items-center border-[3px] border-[#f0ede6] lg:border-[#111111] bg-white shadow-[4px_4px_0px_#f0ede6] lg:shadow-[3px_3px_0px_#111111] focus-within:shadow-[6px_6px_0px_#f0ede6] lg:focus-within:shadow-[5px_5px_0px_#ccff00] transition-all">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onFocus={() => {
            if (keyword.trim()) setIsOpen(true);
          }}
          placeholder="Serkap makna..."
          // w-full agar melebar sejajar dengan menu di mobile
          className="w-full lg:w-[220px] px-[12px] py-[10px] lg:py-[8px] font-mono text-[0.95rem] lg:text-[0.85rem] font-bold text-[#111111] bg-transparent outline-none placeholder:text-[#888888] placeholder:font-normal"
        />

        {keyword ? (
          <button
            type="button"
            onClick={() => {
              setKeyword("");
              setIsOpen(false);
            }}
            className="px-[12px] lg:px-[10px] py-[10px] lg:py-[8px] bg-[#ff3333] text-white font-mono font-black text-[0.9rem] lg:text-[0.8rem] border-l-[3px] border-[#f0ede6] lg:border-[#111111] hover:bg-[#111111] transition-colors shrink-0"
          >
            X
          </button>
        ) : (
          <div className="px-[14px] lg:px-[12px] py-[10px] lg:py-[8px] bg-[#111111] text-[#ccff00] font-mono font-black text-[1rem] lg:text-[0.9rem] flex items-center justify-center border-l-[3px] border-[#f0ede6] lg:border-transparent shrink-0">
            ⌕
          </div>
        )}
      </div>

      {/* 3. PANEL DROPDOWN: Disesuaikan agar tidak luber di HP */}
      {isOpen && (
        <div className="absolute left-0 lg:left-auto lg:right-0 top-[calc(100%+12px)] w-full lg:w-[380px] bg-white border-[3px] border-[#f0ede6] lg:border-[#111111] shadow-[6px_6px_0px_#f0ede6] lg:shadow-[8px_8px_0px_#111111] z-[999] max-h-[400px] overflow-y-auto flex flex-col">
          <div className="bg-[#111111] text-[#ccff00] px-[15px] py-[8px] font-mono text-[0.75rem] font-black uppercase flex justify-between items-center sticky top-0 z-10 border-b-[2px] border-[#f0ede6] lg:border-[#111111]">
            <span>Hasil Pencarian</span>
            <span>{isLoading ? "..." : `${results.length} Ditemukan`}</span>
          </div>

          {isLoading && (
            <div className="p-[25px] text-center font-mono font-bold text-[0.85rem] text-[#555] animate-pulse">
              [ MENYERGAP ARSIP... ]
            </div>
          )}

          {!isLoading && results.length === 0 && (
            <div className="p-[25px] text-center font-mono text-[0.85rem] text-[#777]">
              Tidak ditemukan data dengan kata kunci{" "}
              <span className="font-bold text-[#111]">"{keyword}"</span>.
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <div className="flex flex-col divide-y-2 divide-dashed divide-[#cccccc]">
              {results.map((item) => {
                if (item.tipe === "PENUTUR") {
                  return (
                    <Link
                      key={`penutur-${item.id}`}
                      // PERBAIKAN: Menggunakan slug alih-alih id, dengan fallback ke id jika kosong
                      href={`/penutur/${item.slug || item.id}`}
                      onClick={() => setIsOpen(false)}
                      className="p-[15px] bg-[#ccff00]/30 hover:bg-[#ccff00] transition-colors flex flex-col gap-[6px] no-underline text-[#111111] group"
                    >
                      <div className="flex justify-between items-center font-mono text-[0.7rem] font-bold uppercase">
                        <span className="bg-[#111111] text-[#ccff00] px-[6px] py-[2px] group-hover:bg-white group-hover:text-[#111] transition-colors">
                          [ PROFIL PENUTUR ]
                        </span>
                        <span className="text-[#555] group-hover:text-[#111]">
                          👤 Penulis
                        </span>
                      </div>
                      <h4 className="font-serif font-black italic text-[1.2rem] leading-[1.1] text-[#111111] group-hover:underline">
                        {item.nama}
                      </h4>
                      <p className="font-sans text-[0.8rem] text-[#444] font-semibold line-clamp-1 group-hover:text-[#111]">
                        {item.bioSingkat ||
                          "Klik untuk melihat seluruh karya dari penutur ini."}
                      </p>
                    </Link>
                  );
                }

                return (
                  <Link
                    key={`karya-${item.id}`}
                    href={getUrl(item.rubrik, item.slug)}
                    onClick={() => setIsOpen(false)}
                    className="p-[15px] hover:bg-[#f4f4f0] transition-colors flex flex-col gap-[6px] no-underline text-[#111111] group"
                  >
                    <div className="flex justify-between items-center font-mono text-[0.7rem] font-bold uppercase text-[#777]">
                      <span className="bg-[#111] text-[#00f0ff] px-[6px] py-[2px] group-hover:bg-[#00f0ff] group-hover:text-[#111] transition-colors">
                        {formatRubrik(item.rubrik)}
                      </span>
                      <span>
                        {item.edisi
                          ? `Edisi ${item.edisi.nomorEdisi}`
                          : "Lepas"}
                      </span>
                    </div>
                    <h4 className="font-serif font-black text-[1.1rem] leading-[1.2] group-hover:text-[#7000ff] transition-colors line-clamp-2">
                      {item.judul}
                    </h4>
                    <div className="font-mono text-[0.8rem] font-semibold text-[#555] flex items-center gap-[5px]">
                      <span className="text-[#7000ff]">✒</span>
                      <span>{item.penutur?.nama || "Dari Redaksi"}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <div className="bg-[#f4f4f0] text-[#777] px-[15px] py-[6px] font-mono text-[0.7rem] text-center border-t-[2px] border-[#f0ede6] lg:border-[#111111] sticky bottom-0">
              Menampilkan maksimal 10 hasil paling relevan
            </div>
          )}
        </div>
      )}
    </div>
  );
}
