"use client";

import { useState, useEffect, useRef } from "react";
import { Plus } from "@repo/ui/icons";
import {
  getSemuaEdisi,
  tambahEdisiAction,
  editEdisiAction,
  hapusEdisiAction,
} from "@/features/content/actions/edisi";

export function EdisiContainer() {
  const [edisiList, setEdisiList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State Pencarian & Sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // State Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // State Form Input
  const [inputNomor, setInputNomor] = useState("");
  const [inputTema, setInputTema] = useState("");
  const [inputStatus, setInputStatus] = useState("DRAFT");
  const formRef = useRef<HTMLFormElement>(null);

  const fetchEdisi = async () => {
    setIsLoading(true);
    const data = await getSemuaEdisi();
    setEdisiList(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchEdisi();
  }, []);

  const filteredList = edisiList.filter(
    (edisi) =>
      edisi.temaJudul.toLowerCase().includes(searchTerm.toLowerCase()) ||
      edisi.nomorEdisi.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const sortedList = [...filteredList].sort((a, b) => {
    const comparison = a.nomorEdisi.localeCompare(b.nomorEdisi, undefined, {
      numeric: true,
      sensitivity: "base",
    });
    return sortOrder === "asc" ? comparison : -comparison;
  });

  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedId(null);
    setInputNomor("");
    setInputTema("");
    setInputStatus("DRAFT");
    setIsModalOpen(true);
  };

  const openEditModal = (edisi: any) => {
    setIsEditMode(true);
    setSelectedId(edisi.id);
    setInputNomor(edisi.nomorEdisi);
    setInputTema(edisi.temaJudul);
    setInputStatus(edisi.status);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setInputNomor("");
    setInputTema("");
    setInputStatus("DRAFT");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("nomorEdisi", inputNomor);
    formData.append("temaJudul", inputTema);
    formData.append("status", inputStatus);

    const result =
      isEditMode && selectedId
        ? await editEdisiAction(selectedId, formData)
        : await tambahEdisiAction(formData);

    if (result.success) {
      closeModal();
      fetchEdisi();
    } else {
      alert(result.message);
    }
  };

  const handleDelete = async (id: string, nomor: string) => {
    const isConfirmed = window.confirm(
      `Yakin ingin menghapus Edisi No. ${nomor}?`,
    );
    if (isConfirmed) {
      const result = await hapusEdisiAction(id);
      if (result.success) fetchEdisi();
      else alert(result.message);
    }
  };

  return (
    <>
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[30px] border-b-2 border-[#262626] pb-4 gap-4">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
            Arsip Edisi.
          </h1>
          <p className="mt-1 text-xs text-[#888888]">
            Kelola data penerbitan tri-mingguan.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#ccff00] bg-[#ccff00] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] transition-all hover:bg-[#bde600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Tambah Edisi
        </button>
      </header>

      {/* Toolbar Pencarian */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center mb-[20px] gap-[15px]">
        <div className="flex w-full md:max-w-[400px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]"
            placeholder="Cari tema atau nomor edisi..."
          />
        </div>
        <div className="text-[0.8rem] md:text-[0.85rem] text-[#888888] w-full md:w-auto text-left md:text-right">
          Menampilkan{" "}
          <strong className="text-white">{sortedList.length}</strong> Edisi
        </div>
      </div>

      {/* TABEL ARSIP EDISI (RESPONSIF KARTU) */}
      <div className="bg-transparent md:bg-[#111111] border-0 md:border-2 md:border-[#2b2b2b] mb-[30px]">
        <table className="w-full border-collapse text-left">
          <thead className="hidden md:table-header-group bg-[#161616]">
            <tr>
              <th
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#ccff00] border-b-2 border-[#333] cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() =>
                  setSortOrder(sortOrder === "desc" ? "asc" : "desc")
                }
                title="Klik untuk mengurutkan"
              >
                No. Edisi {sortOrder === "desc" ? "↓" : "↑"}
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] border-b-2 border-[#333]">
                Tema
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] border-b-2 border-[#333]">
                Jumlah Karya
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] border-b-2 border-[#333]">
                Status
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] border-b-2 border-[#333] text-right">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group">
            {isLoading ? (
              <tr className="block md:table-row">
                <td
                  colSpan={5}
                  className="block md:table-cell p-[40px] text-center border-b border-[#222]"
                >
                  <p className="font-mono text-[#ccff00] text-[0.9rem] uppercase animate-pulse">
                    Memuat Data...
                  </p>
                </td>
              </tr>
            ) : sortedList.length > 0 ? (
              sortedList.map((edisi) => (
                <tr
                  key={edisi.id}
                  className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222222] mb-[15px] md:mb-0 hover:bg-[#161616] transition-colors"
                >
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">
                      Edisi:
                    </span>
                    <strong className="text-[1.2rem] text-[#f4f4f0] font-mono">
                      {edisi.nomorEdisi}
                    </strong>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2 block mb-[5px]">
                      Tema:
                    </span>
                    <div className="font-serif text-[1.1rem] md:text-[1.2rem] text-[#f4f4f0] leading-tight">
                      {edisi.temaJudul}
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none text-[#aaa]">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">
                      Jumlah Karya:
                    </span>
                    <strong className="text-white text-[1.1rem]">
                      {edisi._count.karya}
                    </strong>{" "}
                    <span className="hidden md:inline">Tulisan</span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">
                      Status:
                    </span>
                    <span
                      className={`inline-block p-[4px_10px] text-[0.75rem] font-black uppercase border ${
                        edisi.status === "PUBLISHED"
                          ? "text-[#ccff00] border-[#ccff00] bg-[#222]"
                          : "text-[#888888] border-[#444] bg-[#222]"
                      }`}
                    >
                      {edisi.status}
                    </span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right flex md:table-cell gap-2 mt-2 md:mt-0">
                    <button
                      onClick={() => openEditModal(edisi)}
                      className="inline-block flex-1 border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-center text-xs font-bold text-[#f4f4f0] transition-colors hover:border-[#ccff00] hover:text-[#ccff00] md:mr-2 md:flex-none"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(edisi.id, edisi.nomorEdisi)}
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
                  colSpan={5}
                  className="block md:table-cell p-[40px] text-center border-b border-[#222]"
                >
                  <p className="font-mono text-[#888888] text-[0.9rem] uppercase">
                    Tidak ada arsip edisi ditemukan
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL TAMBAH/EDIT */}
      {isModalOpen && (
        <div className="fixed inset-0 w-full h-[100dvh] bg-black/80 z-[1000] flex justify-center items-center p-[10px] md:p-5 animate-in fade-in duration-300">
          <div className="bg-[#111111] border-2 border-[#ccff00] w-full max-w-[500px] p-[20px] md:p-[25px] shadow-[8px_8px_0px_#1e1e1e] animate-in slide-in-from-bottom-4">
            <h3 className="font-serif text-[1.3rem] md:text-[1.5rem] font-black text-[#ccff00] mb-[20px]">
              {isEditMode ? "Edit Edisi" : "Tambah Edisi Baru"}
            </h3>

            <form ref={formRef} onSubmit={handleSubmit}>
              <div className="mb-[15px] md:mb-[20px]">
                <label className="block text-[0.75rem] md:text-[0.8rem] font-bold uppercase text-[#aaa] mb-[8px]">
                  Nomor Edisi
                </label>
                <input
                  type="text"
                  value={inputNomor}
                  onChange={(e) => setInputNomor(e.target.value)}
                  className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]"
                  placeholder="Contoh: 02"
                  required
                />
              </div>

              <div className="mb-[15px] md:mb-[20px]">
                <label className="block text-[0.75rem] md:text-[0.8rem] font-bold uppercase text-[#aaa] mb-[8px]">
                  Tema / Judul Edisi
                </label>
                <input
                  type="text"
                  value={inputTema}
                  onChange={(e) => setInputTema(e.target.value)}
                  className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]"
                  placeholder="Tema besar edisi..."
                  required
                />
              </div>

              <div className="mb-[20px]">
                <label className="block text-[0.75rem] md:text-[0.8rem] font-bold uppercase text-[#aaa] mb-[8px]">
                  Status Penerbitan
                </label>
                <select
                  value={inputStatus}
                  onChange={(e) => setInputStatus(e.target.value)}
                  className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                </select>
              </div>

              {/* Flex-col-reverse untuk membalik urutan di HP (Simpan di atas Batal) */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-[10px] mt-[25px]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full sm:w-auto bg-transparent border border-[#555] text-[#f4f4f0] p-[10px_15px] md:p-[8px_15px] font-sans text-[0.85rem] font-bold cursor-pointer hover:bg-[#f4f4f0] hover:text-[#0a0a0a]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#ccff00] bg-[#ccff00] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] transition-all hover:bg-[#bde600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 sm:w-auto"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
