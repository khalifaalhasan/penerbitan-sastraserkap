"use client";

import { useState, useEffect, useRef } from "react";
import {
  getSemuaEdisi,
  tambahEdisiAction,
  editEdisiAction,
  hapusEdisiAction,
} from "@/app/actions/edisi";

export default function ArsipEdisiPage() {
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
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[30px] border-b-[3px] border-c-lime pb-[15px] gap-4">
        <div>
          <h1 className="font-serif text-[2.2rem] md:text-[3rem] font-black italic leading-none mb-2">
            Arsip Edisi.
          </h1>
          <p className="text-[#aaa] text-[0.85rem] md:text-base">
            Kelola data penerbitan tri-mingguan.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-c-lime text-[#0a0a0a] font-sans text-[0.9rem] font-black uppercase p-[12px_20px] border-2 border-c-lime cursor-pointer shadow-[4px_4px_0px_#fff] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#fff] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#fff] flex items-center gap-[8px] w-full md:w-auto justify-center mt-2 md:mt-0"
        >
          ✚ Tambah Edisi
        </button>
      </header>

      {/* Toolbar Pencarian */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center mb-[20px] gap-[15px]">
        <div className="flex w-full md:max-w-[400px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-[10px_15px] md:p-[12px_15px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] font-mono text-[0.9rem] outline-none focus:border-c-cyan"
            placeholder="Cari tema atau nomor edisi..."
          />
        </div>
        <div className="text-[0.8rem] md:text-[0.85rem] text-[#888] w-full md:w-auto text-left md:text-right">
          Menampilkan{" "}
          <strong className="text-white">{sortedList.length}</strong> Edisi
        </div>
      </div>

      {/* TABEL ARSIP EDISI (RESPONSIF KARTU) */}
      <div className="bg-transparent md:bg-[#1a1a1a] border-0 md:border-2 md:border-[#333] mb-[30px]">
        <table className="w-full border-collapse text-left">
          <thead className="hidden md:table-header-group bg-black">
            <tr>
              <th
                className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-c-cyan border-b-2 border-[#333] cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() =>
                  setSortOrder(sortOrder === "desc" ? "asc" : "desc")
                }
                title="Klik untuk mengurutkan"
              >
                No. Edisi {sortOrder === "desc" ? "↓" : "↑"}
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] border-b-2 border-[#333]">
                Tema
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] border-b-2 border-[#333]">
                Jumlah Karya
              </th>
              <th className="p-[15px_20px] text-[0.85rem] uppercase tracking-[1px] text-[#888] border-b-2 border-[#333]">
                Status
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
                  colSpan={5}
                  className="block md:table-cell p-[40px] text-center border-b border-[#222]"
                >
                  <p className="font-mono text-c-lime text-[0.9rem] uppercase animate-pulse">
                    [ Memuat Data... ]
                  </p>
                </td>
              </tr>
            ) : sortedList.length > 0 ? (
              sortedList.map((edisi) => (
                <tr
                  key={edisi.id}
                  className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222] mb-[15px] md:mb-0 hover:bg-[#1a1a1a] transition-colors"
                >
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">
                      Edisi:
                    </span>
                    <strong className="text-[1.2rem] text-[#f4f4f0] font-mono">
                      {edisi.nomorEdisi}
                    </strong>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2 block mb-[5px]">
                      Tema:
                    </span>
                    <div className="font-serif text-[1.1rem] md:text-[1.2rem] text-[#f4f4f0] leading-tight">
                      {edisi.temaJudul}
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none text-[#aaa]">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">
                      Jumlah Karya:
                    </span>
                    <strong className="text-white text-[1.1rem]">
                      {edisi._count.karya}
                    </strong>{" "}
                    <span className="hidden md:inline">Tulisan</span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888] text-[0.75rem] uppercase font-bold mr-2">
                      Status:
                    </span>
                    <span
                      className={`inline-block p-[4px_10px] text-[0.75rem] font-black uppercase border ${
                        edisi.status === "PUBLISHED"
                          ? "text-c-lime border-c-lime bg-[#222]"
                          : "text-[#888] border-[#444] bg-[#222]"
                      }`}
                    >
                      {edisi.status}
                    </span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right flex md:table-cell gap-2 mt-2 md:mt-0">
                    <button
                      onClick={() => openEditModal(edisi)}
                      className="w-full md:w-auto text-center bg-transparent border border-[#555] text-[#f4f4f0] p-[10px_12px] md:p-[6px_12px] font-sans text-[0.8rem] cursor-pointer transition-all hover:bg-[#f4f4f0] hover:text-[#0a0a0a] md:mr-[5px]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(edisi.id, edisi.nomorEdisi)}
                      className="w-full md:w-auto text-center bg-transparent border border-c-red text-c-red p-[10px_12px] md:p-[6px_12px] font-sans text-[0.8rem] cursor-pointer transition-all hover:bg-c-red hover:text-[#0a0a0a]"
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
                  <p className="font-mono text-[#888] text-[0.9rem] uppercase">
                    [ Tidak ada arsip edisi ditemukan ]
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
          <div className="bg-[#1a1a1a] border-2 border-c-lime w-full max-w-[500px] p-[20px] md:p-[25px] shadow-[6px_6px_0px_#000] md:shadow-[8px_8px_0px_#000] animate-in slide-in-from-bottom-4">
            <h3 className="font-serif text-[1.3rem] md:text-[1.5rem] font-black text-c-lime mb-[20px]">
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
                  className="w-full p-[10px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] outline-none focus:border-c-cyan text-[0.9rem] md:text-[1rem]"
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
                  className="w-full p-[10px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] outline-none focus:border-c-cyan text-[0.9rem] md:text-[1rem]"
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
                  className="w-full p-[10px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] outline-none focus:border-c-cyan cursor-pointer uppercase text-[0.85rem] md:text-[0.9rem]"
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
                  className="w-full sm:w-auto bg-c-lime border-2 border-c-lime text-[#0a0a0a] p-[10px_15px] md:p-[8px_15px] font-sans text-[0.85rem] font-bold uppercase cursor-pointer shadow-[3px_3px_0px_#fff] sm:shadow-[2px_2px_0px_#fff] hover:translate-y-[-2px] hover:translate-x-[-2px]"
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
