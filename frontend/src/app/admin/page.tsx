"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getDashboardData, hapusKaryaAction } from "@/app/actions/dashboard";

export default function AdminDashboard() {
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
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[30px] border-b-[3px] border-c-lime pb-[15px] gap-4">
        <div>
          <h1 className="font-serif text-[2.2rem] md:text-[3rem] font-black italic leading-none mb-2">Ikhtisar Redaksi.</h1>
          <p className="text-[#aaa] text-[0.85rem] md:text-base">
            Selamat datang, {userName}. <br className="md:hidden" />
            <span className="font-mono text-[#888] md:ml-1">{currentDate}</span>
          </p>
        </div>
        <Link 
          href="/admin/tambahtulisan"
          className="bg-c-lime text-[#0a0a0a] font-sans text-[0.9rem] font-black uppercase p-[12px_20px] border-2 border-c-lime cursor-pointer shadow-[4px_4px_0px_#fff] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#fff] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#fff] flex items-center justify-center gap-[8px] w-full md:w-auto mt-2 md:mt-0"
        >
          ✚ TAMBAH KARYA
        </Link>
      </header>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[15px] mb-[40px]">
        {[
          { val: stats.karyaDiterima, label: 'Tulisan Diterima', color: 'text-c-lime', border: 'hover:border-c-lime' },
          { val: stats.menungguKurasi, label: 'Menunggu Kurasi', color: 'text-c-red', border: 'border-[#333] hover:border-c-red', staticBorder: 'border-c-red' },
          { val: stats.penuturTerdaftar, label: 'Penutur Terdaftar', color: 'text-c-lime', border: 'hover:border-c-lime' },
          { val: stats.edisiTerbit, label: 'Edisi Terbit', color: 'text-c-lime', border: 'hover:border-c-lime' },
        ].map((stat, i) => (
          <div key={i} className={`bg-bg-panel border-2 ${stat.staticBorder || 'border-[#333]'} p-[20px] md:p-[25px] flex flex-col transition-all hover:-translate-y-1 ${stat.border}`}>
            <span className={`font-serif text-[2.5rem] md:text-[3.5rem] font-black leading-none mb-[10px] ${stat.color}`}>{stat.val}</span>
            <span className="text-[0.8rem] md:text-[0.9rem] font-bold uppercase text-[#aaa] tracking-[1px]">{stat.label}</span>
          </div>
        ))}
      </div>

      <h2 className="font-sans text-[1.1rem] md:text-[1.2rem] font-black uppercase mb-[20px] flex items-center gap-[10px] before:content-[''] before:inline-block before:w-[15px] before:h-[15px] before:bg-c-cyan">
        Katalog Karya
      </h2>

      {/* TOOLBAR PENCARIAN */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-[20px] gap-[15px]">
        <div className="flex w-full md:max-w-[400px]">
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-[10px_15px] bg-bg-panel border-2 border-[#333] text-[#f4f4f0] font-mono text-[0.9rem] outline-none focus:border-c-cyan" 
            placeholder="Cari karya / penulis..."
          />
        </div>
        <div className="text-[0.8rem] md:text-[0.85rem] text-[#888] w-full md:w-auto text-left md:text-right">
          Total <strong className="text-white">{sortedList.length}</strong> Karya
        </div>
      </div>
      
      {/* TABLE SECTION */}
      <div className="bg-bg-panel md:border-2 md:border-[#333] mb-[30px]">
        <table className="w-full border-collapse text-left">
          
          <thead className="hidden md:table-header-group bg-black border-b-2 border-[#333]">
            <tr>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888]">Karya & Penutur</th>
              <th 
                className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-c-cyan cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() => { setSortBy("rubrik"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}
              >
                Rubrik {sortBy === "rubrik" ? (sortOrder === "desc" ? "↓" : "↑") : ""}
              </th>
              {/* HEADER STATUS DITAMBAHKAN */}
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888]">Status</th>
              <th 
                className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-c-cyan cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() => { setSortBy("tanggal"); setSortOrder(sortOrder === "asc" ? "desc" : "asc"); }}
              >
                Tgl Masuk {sortBy === "tanggal" ? (sortOrder === "desc" ? "↓" : "↑") : ""}
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group">
            {isLoading ? (
              <tr className="block md:table-row">
                <td colSpan={5} className="block md:table-cell p-[40px] text-center border-b border-[#222]">
                  <p className="font-mono text-c-lime text-[0.9rem] uppercase animate-pulse">[ Memuat Data... ]</p>
                </td>
              </tr>
            ) : paginatedList.length > 0 ? (
              paginatedList.map((row) => (
                <tr key={row.id} className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222] hover:bg-[#1a1a1a] mb-[15px] md:mb-0 transition-colors">
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <div className="font-serif text-[1.2rem] md:text-[1.3rem] font-bold text-[#f4f4f0] leading-tight">{row.judul}</div>
                    <div className="font-sans text-[0.85rem] text-[#aaa] mt-[5px]">Oleh: <span className="text-white">{row.penutur?.nama || "Anonim"}</span></div>
                  </td>
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">Rubrik:</span>
                    <span className="bg-[#222] text-[#ccc] p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-bold uppercase tracking-wider border border-[#444] inline-block mt-1 md:mt-0">
                      {row.rubrik.replace('_', ' ')}
                    </span>
                  </td>

                  {/* KOLOM STATUS DITAMBAHKAN */}
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">Status:</span>
                    <span className={`inline-block p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-black uppercase border mt-1 md:mt-0 ${
                      row.status === 'PUBLISHED' 
                        ? 'text-c-lime border-c-lime bg-[#222]' 
                        : 'text-c-cyan border-c-cyan bg-[#222]'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none font-mono text-[0.85rem] md:text-[0.9rem] text-[#aaa]">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2 font-sans">Masuk:</span>
                    {new Date(row.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  
                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right flex md:table-cell gap-2 mt-2 md:mt-0">
                    <Link 
                      href={`/admin/tambahtulisan?edit=${row.id}`}
                      className="flex-1 md:flex-none text-center bg-transparent border border-c-cyan text-c-cyan p-[8px_12px] md:p-[6px_12px] font-sans text-[0.8rem] font-bold cursor-pointer transition-all hover:bg-c-cyan hover:text-[#0a0a0a]"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={() => handleDelete(row.id, row.judul)}
                      className="flex-1 md:flex-none text-center bg-transparent border border-c-red text-c-red p-[8px_12px] md:p-[6px_12px] font-sans text-[0.8rem] font-bold cursor-pointer transition-all hover:bg-c-red hover:text-[#0a0a0a]"
                    >
                      Hapus
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr className="block md:table-row">
                <td colSpan={5} className="block md:table-cell p-[40px] text-center border-b border-[#222]">
                  <p className="font-mono text-[#888] text-[0.9rem] uppercase">[ Belum ada karya ditemukan ]</p>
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
            className="bg-bg-panel text-[#aaa] border border-[#444] p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all disabled:opacity-40 hover:not-disabled:bg-[#333]"
          >
            ◄ Prev
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button 
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all border ${
                currentPage === page ? 'bg-c-lime text-[#0a0a0a] border-c-lime' : 'bg-bg-panel text-[#aaa] border-[#444] hover:bg-[#333]'
              }`}
            >
              {page}
            </button>
          ))}

          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="bg-bg-panel text-[#aaa] border border-[#444] p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all disabled:opacity-40 hover:not-disabled:bg-[#333]"
          >
            Next ►
          </button>
        </div>
      )}
    </div>
  );
}