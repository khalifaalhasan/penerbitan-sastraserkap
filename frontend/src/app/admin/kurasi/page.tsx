"use client";

import { useState, useEffect } from "react";
import {
  getKaryaMenungguKurasi,
  getEdisiTersedia,
  terbitkanKaryaAction,
  tolakKaryaAction,
} from "@/app/actions/kurasi";

export default function KurasiPage() {
  const [antreanList, setAntreanList] = useState<any[]>([]);
  const [edisiList, setEdisiList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const [selectedKarya, setSelectedKarya] = useState<any | null>(null);
  const [selectedEdisiId, setSelectedEdisiId] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    const [antreanData, edisiData] = await Promise.all([
      getKaryaMenungguKurasi(),
      getEdisiTersedia(),
    ]);
    setAntreanList(antreanData);
    setEdisiList(edisiData);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredList = antreanList.filter(
    (karya) =>
      karya.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (karya.penutur?.nama || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  const sortedList = [...filteredList].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const openReviewModal = (karya: any) => {
    setSelectedKarya(karya);
    setSelectedEdisiId("");
  };

  const closeReviewModal = () => {
    setSelectedKarya(null);
  };

  const handleTerima = async () => {
    if (!selectedEdisiId) {
      alert("Harap pilih Edisi terlebih dahulu sebelum menerbitkan!");
      return;
    }

    setIsProcessing(true);
    const result = await terbitkanKaryaAction(
      selectedKarya.id,
      selectedEdisiId,
    );
    if (result.success) {
      closeReviewModal();
      fetchData();
    } else {
      alert(result.message);
    }
    setIsProcessing(false);
  };

  const handleTolak = async (id: string, judul: string) => {
    const isConfirmed = window.confirm(
      `Apakah kamu yakin ingin MENOLAK dan MENGHAPUS naskah "${judul}" secara permanen?`,
    );
    if (isConfirmed) {
      const result = await tolakKaryaAction(id);
      if (result.success) {
        closeReviewModal();
        fetchData();
      } else {
        alert(result.message);
      }
    }
  };

  return (
    <>
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-[30px] border-b-[3px] border-c-lime pb-[15px] gap-5">
        <div>
          <h1 className="font-serif text-[2.2rem] lg:text-[3rem] font-black italic">
            Kurasi Naskah.
          </h1>
          <p className="text-[#aaa] mt-[5px]">
            Tinjau naskah draf, pilih, dan tentukan edisi penerbitannya.
          </p>
        </div>
      </header>

      {/* Toolbar Pencarian */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center mb-[20px] gap-[15px]">
        <div className="flex w-full lg:max-w-[400px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-[12px_15px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] font-mono text-[0.9rem] outline-none focus:border-c-cyan"
            placeholder="Cari judul draf / penulis..."
          />
        </div>
        <div className="text-[0.85rem] text-[#888] w-full lg:w-auto text-left lg:text-right">
          <strong className="text-c-lime text-[1.2rem]">
            {sortedList.length}
          </strong>{" "}
          Naskah Menunggu
        </div>
      </div>

      {/* TABEL ANTREAN (RESPONSIF KARTU) */}
      <div className="bg-transparent md:bg-[#1a1a1a] border-0 md:border-2 md:border-[#333] mb-[30px]">
        <table className="w-full border-collapse text-left">
          <thead className="hidden md:table-header-group bg-black">
            <tr>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] border-b-2 border-[#333]">
                Informasi Naskah
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] border-b-2 border-[#333]">
                Rubrik
              </th>
              <th
                className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-c-cyan border-b-2 border-[#333] cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() =>
                  setSortOrder(sortOrder === "desc" ? "asc" : "desc")
                }
                title="Klik untuk mengurutkan waktu"
              >
                Tanggal Masuk {sortOrder === "desc" ? "↓" : "↑"}
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] border-b-2 border-[#333] text-right">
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
                    [ Memuat Antrean... ]
                  </p>
                </td>
              </tr>
            ) : sortedList.length > 0 ? (
              sortedList.map((row) => (
                <tr
                  key={row.id}
                  className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222] mb-[15px] md:mb-0 hover:bg-[#1a1a1a] transition-colors"
                >
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <div className="font-serif text-[1.2rem] md:text-[1.3rem] font-bold text-[#f4f4f0] leading-tight">
                      {row.judul}
                    </div>
                    <div className="font-sans text-[0.85rem] text-[#aaa] mt-[5px]">
                      Oleh:{" "}
                      <span className="text-white font-bold">
                        {row.penutur?.nama || "Anonim"}
                      </span>
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">
                      Rubrik:
                    </span>
                    <span className="bg-[#222] text-[#ccc] p-[4px_10px] text-[0.7rem] md:text-[0.75rem] font-bold uppercase tracking-wider border border-[#444] inline-block mt-1 md:mt-0">
                      {row.rubrik.replace("_", " ")}
                    </span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none font-mono text-[0.85rem] md:text-[0.9rem] text-[#aaa]">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2 font-sans">
                      Masuk:
                    </span>
                    {new Date(row.createdAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right">
                    <button
                      onClick={() => openReviewModal(row)}
                      className="w-full md:w-auto bg-c-cyan border-2 border-c-cyan text-[#0a0a0a] p-[10px_20px] md:p-[8px_20px] font-sans text-[0.85rem] font-bold uppercase cursor-pointer transition-all hover:bg-transparent hover:text-c-cyan mt-2 md:mt-0 shadow-[3px_3px_0px_#0a0a0a] md:shadow-none active:translate-y-[2px]"
                    >
                      Tinjau Naskah 👁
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
                    [ Tidak ada naskah yang menunggu kurasi ]
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL TINJAUAN & KURASI */}
      {selectedKarya && (
        <div className="fixed inset-0 w-full h-[100dvh] bg-black/90 backdrop-blur-sm z-[1000] flex justify-center items-center p-[10px] md:p-5 animate-in fade-in duration-300">
          <div className="bg-[#fdfdfd] text-[#1a1a1a] w-full max-w-[800px] max-h-[95vh] flex flex-col shadow-[8px_8px_0px_#ccff00] md:shadow-[12px_12px_0px_#ccff00]">
            <div className="p-[15px_20px] md:p-[20px_30px] border-b-2 border-[#1a1a1a] flex justify-between items-center bg-white shrink-0">
              <h3 className="font-sans font-bold uppercase tracking-widest text-[#666] text-[0.75rem] md:text-[0.8rem]">
                Mode Baca Kurasi
              </h3>
              <button
                onClick={closeReviewModal}
                className="bg-transparent border-none text-[#1a1a1a] text-[1.5rem] cursor-pointer hover:text-c-red"
              >
                ✕
              </button>
            </div>

            <div className="p-[20px] md:p-[40px_50px] overflow-y-auto flex-grow bg-white">
              <div className="text-center mb-[30px] md:mb-[40px] border-b border-[#eee] pb-[20px] md:pb-[30px]">
                <h1 className="font-serif italic text-[1.8rem] md:text-[2.5rem] font-black leading-tight">
                  {selectedKarya.judul}
                </h1>
                <p className="font-sans text-[0.9rem] md:text-[1rem] mt-[10px] text-[#666] flex flex-col md:inline-block">
                  <span>
                    Karya:{" "}
                    <strong className="text-[#1a1a1a]">
                      {selectedKarya.penutur?.nama}
                    </strong>
                  </span>
                  <span className="hidden md:inline mx-2">|</span>
                  <span>Rubrik: {selectedKarya.rubrik.replace("_", " ")}</span>
                </p>
              </div>

              <div
                className="prose prose-base md:prose-lg prose-zinc max-w-none font-serif leading-relaxed"
                dangerouslySetInnerHTML={{ __html: selectedKarya.isiKarya }}
              />
            </div>

            {/* AREA AKSI FORM KURASI DI BAWAH MODAL */}
            <div className="bg-[#f0f0f0] border-t-2 border-[#1a1a1a] p-[15px] md:p-[20px_30px] shrink-0">
              <label className="block font-sans text-[0.75rem] md:text-[0.85rem] font-bold uppercase text-[#555] mb-[8px] md:mb-[10px]">
                Pilih Edisi Penerbitan:
              </label>

              <div className="flex flex-col lg:flex-row gap-[10px] md:gap-[15px] items-stretch lg:items-center">
                <select
                  value={selectedEdisiId}
                  onChange={(e) => setSelectedEdisiId(e.target.value)}
                  className="w-full lg:flex-grow p-[10px] md:p-[12px] border-2 border-[#1a1a1a] bg-white font-sans text-[0.9rem] md:text-[1rem] outline-none focus:border-c-cyan"
                >
                  <option value="" disabled>
                    -- Pilih Edisi --
                  </option>
                  {edisiList.length > 0 ? (
                    edisiList.map((edisi) => (
                      <option key={edisi.id} value={edisi.id}>
                        Edisi No. {edisi.nomorEdisi} - {edisi.temaJudul}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      Belum ada edisi dibuat!
                    </option>
                  )}
                </select>

                <div className="flex flex-col sm:flex-row gap-[10px] shrink-0 w-full lg:w-auto mt-[5px] lg:mt-0">
                  <button
                    onClick={() =>
                      handleTolak(selectedKarya.id, selectedKarya.judul)
                    }
                    className="w-full sm:w-auto bg-transparent border-2 border-[#1a1a1a] text-[#1a1a1a] p-[10px_15px] md:p-[12px_20px] font-sans text-[0.85rem] font-bold uppercase hover:bg-c-red hover:border-c-red hover:text-white transition-colors"
                  >
                    Tolak Naskah
                  </button>
                  <button
                    onClick={handleTerima}
                    disabled={isProcessing}
                    className="w-full sm:w-auto bg-[#1a1a1a] border-2 border-[#1a1a1a] text-c-lime p-[10px_15px] md:p-[12px_20px] font-sans text-[0.85rem] font-bold uppercase shadow-[4px_4px_0px_#ccff00] hover:translate-y-[-2px] hover:translate-x-[-2px] transition-transform disabled:opacity-50 disabled:cursor-wait"
                  >
                    {isProcessing ? "Memproses..." : "✓ Terima"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
