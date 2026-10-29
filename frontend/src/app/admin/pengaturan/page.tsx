"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getTulisanDariRedaksi,
  hapusTulisanRedaksi,
} from "@/app/actions/pengaturan";

export default function PengaturanRedaksi() {
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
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
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-[30px] border-b-[3px] border-c-lime pb-[15px] gap-4">
        <div>
          <h1 className="font-serif text-[2.2rem] md:text-[3rem] font-black italic leading-none mb-2">
            Dari Redaksi.
          </h1>
          <p className="text-[#aaa] text-[0.85rem] md:text-base">
            Kelola tulisan kurasi & pengaturan akun.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-[10px] w-full lg:w-auto mt-2 lg:mt-0">
          <button
            onClick={() => setIsAccountModalOpen(true)}
            className="w-full sm:w-auto text-center bg-transparent border-2 border-[#555] text-[#aaa] font-sans text-[0.9rem] font-bold p-[12px_20px] cursor-pointer transition-all hover:text-[#f4f4f0] hover:border-[#f4f4f0] active:translate-y-[2px]"
          >
            Pengaturan Akun
          </button>

          <Link
            href="/admin/tambahtulisan?mode=redaksi"
            className="w-full sm:w-auto text-center bg-c-lime text-[#0a0a0a] font-sans text-[0.9rem] font-black uppercase p-[12px_20px] border-2 border-c-lime cursor-pointer shadow-[3px_3px_0px_#fff] lg:shadow-[4px_4px_0px_#fff] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#fff] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#fff]"
          >
            ✚ Tambah Tulisan
          </Link>
        </div>
      </header>

      <div className="bg-transparent md:bg-bg-panel border-0 md:border-2 md:border-[#333] mb-[30px]">
        <table className="w-full border-collapse text-left">
          <thead className="hidden md:table-header-group bg-black border-b-2 border-[#333]">
            <tr>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] border-b-2 border-[#333] text-[#888]">
                Judul Tulisan
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] border-b-2 border-[#333] text-[#888]">
                Status
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] border-b-2 border-[#333] text-[#888]">
                Tanggal
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] border-b-2 border-[#333] text-[#888] text-right">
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
                  <p className="font-mono text-c-lime text-[0.9rem] uppercase animate-pulse">
                    [ Memuat Data... ]
                  </p>
                </td>
              </tr>
            ) : tulisanList.length > 0 ? (
              tulisanList.map((tulisan) => (
                <tr
                  key={tulisan.id}
                  className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222] hover:bg-[#1a1a1a] mb-[15px] md:mb-0 transition-colors"
                >
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <div className="font-serif text-[1.2rem] md:text-[1.3rem] font-bold text-[#f4f4f0] leading-tight">
                      {tulisan.judul}
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">
                      Status:
                    </span>
                    <span
                      className={`inline-block p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-black uppercase border mt-1 md:mt-0 ${
                        tulisan.status === "PUBLISHED"
                          ? "text-c-lime border-c-lime bg-[#222]"
                          : "text-c-cyan border-c-cyan bg-[#222]"
                      }`}
                    >
                      {tulisan.status}
                    </span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none font-mono text-[0.85rem] md:text-[0.9rem] text-[#aaa]">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2 font-sans">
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
                      href={`/admin/tambahtulisan?edit=${tulisan.id}`}
                      className="flex-1 md:flex-none text-center bg-transparent border border-c-cyan text-c-cyan p-[10px_12px] md:p-[6px_12px] font-sans text-[0.8rem] font-bold cursor-pointer transition-all hover:bg-c-cyan hover:text-[#0a0a0a] mr-0 md:mr-2"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(tulisan.id, tulisan.judul)}
                      className="flex-1 md:flex-none text-center bg-transparent border border-c-red text-c-red p-[10px_12px] md:p-[6px_12px] font-sans text-[0.8rem] font-bold cursor-pointer transition-all hover:bg-c-red hover:text-[#0a0a0a]"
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
                  <p className="font-mono text-[#888] text-[0.9rem] uppercase">
                    [ Belum ada tulisan redaksi ]
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL PENGATURAN AKUN */}
      {isAccountModalOpen && (
        <div className="fixed inset-0 w-full h-[100dvh] bg-black/80 backdrop-blur-sm z-[1000] flex justify-center items-center p-[10px] md:p-5 animate-in fade-in duration-300">
          <div className="bg-bg-panel border-2 border-c-lime w-full max-w-[500px] p-[20px] md:p-[25px] shadow-[6px_6px_0px_#000] md:shadow-[8px_8px_0px_#000] animate-in slide-in-from-bottom-4">
            <h3 className="font-serif text-[1.3rem] md:text-[1.5rem] font-black text-c-lime mb-[20px]">
              Pengaturan Akun
            </h3>

            <form className="space-y-[15px] md:space-y-[20px]">
              <div>
                <label className="block text-[0.75rem] md:text-[0.8rem] font-bold uppercase text-[#aaa] mb-[8px]">
                  Username
                </label>
                <input
                  type="text"
                  className="w-full p-[10px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] font-sans outline-none focus:border-c-cyan text-[0.9rem] md:text-[1rem]"
                  defaultValue="AdminUtama"
                />
              </div>
              <div>
                <label className="block text-[0.75rem] md:text-[0.8rem] font-bold uppercase text-[#aaa] mb-[8px]">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full p-[10px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] font-sans outline-none focus:border-c-cyan text-[0.9rem] md:text-[1rem]"
                  defaultValue="admin@sastraserkap.id"
                />
              </div>
              <div>
                <label className="block text-[0.75rem] md:text-[0.8rem] font-bold uppercase text-[#aaa] mb-[8px]">
                  Sandi Baru
                </label>
                <input
                  type="password"
                  className="w-full p-[10px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] font-sans outline-none focus:border-c-cyan text-[0.9rem] md:text-[1rem]"
                  placeholder="••••••••"
                />
              </div>

              {/* TOMBOL MODAL: Flex-col-reverse agar 'Simpan' di atas pada layar HP */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-[10px] mt-[20px] pt-[20px] border-t-2 border-dashed border-[#333]">
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="w-full sm:w-auto bg-transparent border border-[#555] text-[#f4f4f0] p-[10px_15px] md:p-[8px_15px] font-sans text-[0.85rem] font-bold cursor-pointer hover:bg-[#f4f4f0] hover:text-[#0a0a0a]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-c-lime border-2 border-c-lime text-[#0a0a0a] p-[10px_15px] md:p-[8px_15px] font-sans text-[0.85rem] font-bold cursor-pointer uppercase shadow-[3px_3px_0px_#fff] md:shadow-[2px_2px_0px_#fff] hover:-translate-x-[2px] hover:-translate-y-[2px]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
