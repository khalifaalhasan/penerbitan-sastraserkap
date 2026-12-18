"use client";

import { useState, useEffect } from "react";
import { Plus } from "@repo/ui/icons";
import Link from "next/link";
import {
  getTulisanDariRedaksi,
  hapusTulisanRedaksi,
} from "@/features/content/actions/pengaturan";

export function RedaksiContainer() {
  const [tulisanList, setTulisanList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await getTulisanDariRedaksi();
      if (result.success) {
        setTulisanList(result.data);
      }
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string, judul: string) => {
    const isConfirmed = window.confirm(
      `Yakin ingin menghapus tulisan "${judul}"?`,
    );
    if (isConfirmed) {
      const result = await hapusTulisanRedaksi(id);
      if (result.success) fetchData();
      else alert("Gagal menghapus tulisan.");
    }
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-[30px] border-b-2 border-[#262626] pb-4 gap-4">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
            Dari Redaksi.
          </h1>
          <p className="mt-1 text-xs text-[#888888]">
            Kelola kabar dan tulisan resmi redaksi di situs publik.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-[10px] w-full lg:w-auto mt-2 lg:mt-0">
          <Link
            href="/dashboard/konten/tulis?mode=redaksi"
            className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#ccff00] bg-[#ccff00] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] transition-all hover:bg-[#bde600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 sm:w-auto"
          >
            <Plus className="h-4 w-4" /> Tambah Tulisan
          </Link>
        </div>
      </header>

      <div className="bg-transparent md:bg-[#111111] border-0 md:border-2 md:border-[#2b2b2b] mb-[30px]">
        <table className="w-full border-collapse text-left">
          <thead className="hidden md:table-header-group bg-[#161616] border-b-2 border-[#333]">
            <tr>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider border-b-2 border-[#333] text-[#888888]">
                Judul Tulisan
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider border-b-2 border-[#333] text-[#888888]">
                Status
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider border-b-2 border-[#333] text-[#888888]">
                Tanggal
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider border-b-2 border-[#333] text-[#888888] text-right">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group">
            {isLoading ? (
              <tr className="block md:table-row">
                <td
                  colSpan={4}
                  className="block md:table-cell p-[40px] text-center border-b border-[#222]"
                >
                  <p className="font-mono text-[#ccff00] text-[0.9rem] uppercase animate-pulse">
                    Memuat Data...
                  </p>
                </td>
              </tr>
            ) : tulisanList.length > 0 ? (
              tulisanList.map((tulisan) => (
                <tr
                  key={tulisan.id}
                  className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222222] hover:bg-[#161616] mb-[15px] md:mb-0 transition-colors"
                >
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <div className="font-serif text-[1.2rem] md:text-[1.3rem] font-bold text-[#f4f4f0] leading-tight">
                      {tulisan.judul}
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">
                      Status:
                    </span>
                    <span
                      className={`inline-block p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-black uppercase border mt-1 md:mt-0 ${
                        tulisan.status === "PUBLISHED"
                          ? "text-[#ccff00] border-[#ccff00] bg-[#222]"
                          : "text-[#ccff00] border-[#ccff00] bg-[#222]"
                      }`}
                    >
                      {tulisan.status}
                    </span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none font-mono text-[0.85rem] md:text-[0.9rem] text-[#aaa]">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2 font-sans">
                      Tanggal:
                    </span>
                    {new Date(tulisan.createdAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right flex md:table-cell gap-2 mt-2 md:mt-0">
                    <Link
                      href={`/dashboard/konten/tulis?edit=${tulisan.id}`}
                      className="inline-block flex-1 border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-center text-xs font-bold text-[#f4f4f0] transition-colors hover:border-[#ccff00] hover:text-[#ccff00] md:mr-2 md:flex-none"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(tulisan.id, tulisan.judul)}
                      className="inline-block flex-1 border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-center text-xs font-bold text-[#ff5555] transition-colors hover:border-[#ff5555] md:flex-none"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="block md:table-row">
                <td
                  colSpan={4}
                  className="block md:table-cell p-[40px] text-center border-b border-[#222]"
                >
                  <p className="font-mono text-[#888888] text-[0.9rem] uppercase">
                    Belum ada tulisan redaksi
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
