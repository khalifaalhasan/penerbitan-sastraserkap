"use client";

import { useState, useEffect } from "react";
import { Plus } from "@repo/ui/icons";
import Link from "next/link";
import { getDashboardData, hapusKaryaAction } from "@/features/content/actions/dashboard";

export function KaryaContainer() {
  const [userName, setUserName] = useState("Pimpinan Redaksi");
  const [stats, setStats] = useState({ karyaDiterima: 0, menungguKurasi: 0, penuturTerdaftar: 0, edisiTerbit: 0 });
  const [karyaList, setKaryaList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State untuk Pencarian, Sorting, dan Paginasi
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"tanggal" | "rubrik">("tanggal");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await getDashboardData();
      if (data?.success) {
        setUserName(data.userName);
        setStats(data.stats);
        setKaryaList(data.karyaList);
      }
    } catch (error) {
      console.error("Koneksi ke Server Action terputus:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredList = karyaList.filter((karya) =>
    karya.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (karya.penutur?.nama || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedList = [...filteredList].sort((a, b) => {
    if (sortBy === "rubrik") {
      return sortOrder === "asc"
        ? a.rubrik.localeCompare(b.rubrik)
        : b.rubrik.localeCompare(a.rubrik);
    } else {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    }
  });

  const totalPages = Math.ceil(sortedList.length / itemsPerPage);
  const paginatedList = sortedList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); }, [searchTerm, sortBy, sortOrder]);

  const handleDelete = async (id: string, judul: string) => {
    const isConfirmed = window.confirm(`Yakin ingin menghapus karya "${judul}" secara permanen?`);
    if (isConfirmed) {
      const result = await hapusKaryaAction(id);
      if (result.success) fetchData();
      else alert("Gagal menghapus karya.");
    }
  };

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="w-full max-w-full overflow-hidden">
      {/* HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[30px] border-b-2 border-[#262626] pb-4 gap-4">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">Karya Situs.</h1>
          <p className="mt-1 text-xs text-[#888888]">
            Selamat datang, {userName}. <br className="md:hidden" />
            <span className="font-mono text-[#888888] md:ml-1">{currentDate}</span>
          </p>
        </div>
        <Link 
          href="/dashboard/konten/tulis"
          className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#ccff00] bg-[#ccff00] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] transition-all hover:bg-[#bde600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 sm:w-auto"
        >
          <Plus className="h-4 w-4" /> TAMBAH KARYA
        </Link>
      </header>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[15px] mb-[40px]">
        {[
          { val: stats.karyaDiterima, label: 'Tulisan Diterima', color: 'text-[#ccff00]', border: 'hover:border-[#ccff00]' },
          { val: stats.menungguKurasi, label: 'Menunggu Kurasi', color: 'text-[#ff5555]', border: 'border-[#333] hover:border-[#ff5555]', staticBorder: 'border-[#ff5555]' },
          { val: stats.penuturTerdaftar, label: 'Penutur Terdaftar', color: 'text-[#ccff00]', border: 'hover:border-[#ccff00]' },
          { val: stats.edisiTerbit, label: 'Edisi Terbit', color: 'text-[#ccff00]', border: 'hover:border-[#ccff00]' },
        ].map((stat, i) => (
          <div key={i} className={`bg-[#111111] border-2 ${stat.staticBorder || 'border-[#333]'} p-[20px] md:p-[25px] flex flex-col transition-all hover:-translate-y-1 ${stat.border}`}>
            <span className={`font-serif text-[2.5rem] md:text-[3.5rem] font-black leading-none mb-[10px] ${stat.color}`}>{stat.val}</span>
            <span className="text-[0.8rem] md:text-[0.9rem] font-bold uppercase text-[#aaa] tracking-[1px]">{stat.label}</span>
          </div>
        ))}
      </div>

      <h2 className="font-sans text-[1.1rem] md:text-[1.2rem] font-black uppercase mb-[20px] flex items-center gap-[10px] before:content-[''] before:inline-block before:w-[15px] before:h-[15px] before:bg-[#ccff00]">
        Katalog Karya
      </h2>

      {/* TOOLBAR PENCARIAN */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-[20px] gap-[15px]">
        <div className="flex w-full md:max-w-[400px]">
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]" 
            placeholder="Cari karya / penulis..."
          />
        </div>
        <div className="text-[0.8rem] md:text-[0.85rem] text-[#888888] w-full md:w-auto text-left md:text-right">
          Total <strong className="text-white">{sortedList.length}</strong> Karya
        </div>
      </div>
      
      {/* TABLE SECTION */}
      <div className="bg-[#111111] md:border-2 md:border-[#2b2b2b] mb-[30px]">
        <table className="w-full border-collapse text-left">
          
          <thead className="hidden md:table-header-group bg-[#161616] border-b-2 border-[#333]">
            <tr>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888]">Karya & Penutur</th>
              <th 
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#ccff00] cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() => { setSortBy("rubrik"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}
              >
                Rubrik {sortBy === "rubrik" ? (sortOrder === "desc" ? "↓" : "↑") : ""}
              </th>
              {/* HEADER STATUS DITAMBAHKAN */}
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888]">Status</th>
              <th 
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#ccff00] cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() => { setSortBy("tanggal"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}
              >
                Tgl Masuk {sortBy === "tanggal" ? (sortOrder === "desc" ? "↓" : "↑") : ""}
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group">
            {isLoading ? (
              <tr className="block md:table-row">
                <td colSpan={5} className="block md:table-cell p-[40px] text-center border-b border-[#222]">
                  <p className="font-mono text-[#ccff00] text-[0.9rem] uppercase animate-pulse">Memuat Data...</p>
                </td>
              </tr>
            ) : paginatedList.length > 0 ? (
              paginatedList.map((row) => (
                <tr key={row.id} className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222222] hover:bg-[#161616] mb-[15px] md:mb-0 transition-colors">
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <div className="font-serif text-[1.2rem] md:text-[1.3rem] font-bold text-[#f4f4f0] leading-tight">{row.judul}</div>
                    <div className="font-sans text-[0.85rem] text-[#aaa] mt-[5px]">Oleh: <span className="text-white">{row.penutur?.nama || "Anonim"}</span></div>
                  </td>
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">Rubrik:</span>
                    <span className="bg-[#222] text-[#ccc] p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-bold uppercase tracking-wider border border-[#444] inline-block mt-1 md:mt-0">
                      {row.rubrik.replace('_', ' ')}
                    </span>
                  </td>

                  {/* KOLOM STATUS DITAMBAHKAN */}
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">Status:</span>
                    <span className={`inline-block p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-black uppercase border mt-1 md:mt-0 ${
                      row.status === 'PUBLISHED' 
                        ? 'text-[#ccff00] border-[#ccff00] bg-[#222]' 
                        : 'text-[#ccff00] border-[#ccff00] bg-[#222]'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none font-mono text-[0.85rem] md:text-[0.9rem] text-[#aaa]">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2 font-sans">Masuk:</span>
                    {new Date(row.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right flex md:table-cell gap-2 mt-2 md:mt-0">
                    <Link 
                      href={`/dashboard/konten/tulis?edit=${row.id}`}
                      className="inline-block flex-1 border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-center text-xs font-bold text-[#f4f4f0] transition-colors hover:border-[#ccff00] hover:text-[#ccff00] md:mr-2 md:flex-none"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={() => handleDelete(row.id, row.judul)}
                      className="inline-block flex-1 border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-center text-xs font-bold text-[#ff5555] transition-colors hover:border-[#ff5555] md:flex-none"
                    >
                      Hapus
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr className="block md:table-row">
                <td colSpan={5} className="block md:table-cell p-[40px] text-center border-b border-[#222]">
                  <p className="font-mono text-[#888888] text-[0.9rem] uppercase">Belum ada karya ditemukan</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {!isLoading && totalPages > 0 && (
        <div className="flex justify-center items-center gap-[6px] md:gap-[8px] flex-wrap">
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="bg-[#111111] text-[#aaa] border border-[#444] p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all disabled:opacity-40 enabled:hover:bg-[#333]"
          >
            Sebelumnya
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button 
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all border ${
                currentPage === page ? 'bg-[#ccff00] text-[#0a0a0a] border-[#ccff00]' : 'bg-[#111111] text-[#aaa] border-[#444] hover:bg-[#333]'
              }`}
            >
              {page}
            </button>
          ))}

          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="bg-[#111111] text-[#aaa] border border-[#444] p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all disabled:opacity-40 enabled:hover:bg-[#333]"
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}