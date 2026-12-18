"use client";

import { useState, useRef, useEffect } from "react";
import { Plus } from "@repo/ui/icons";
import {
  getSemuaPenutur,
  tambahPenuturAction,
  editPenuturAction,
  hapusPenuturAction,
} from "@/features/content/actions/penutur";

const cropAndResizeTo1080 = (file: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("Canvas tidak didukung");

      canvas.width = 1080;
      canvas.height = 1080;

      const size = Math.min(img.width, img.height);
      const startX = (img.width - size) / 2;
      const startY = (img.height - size) / 2;

      ctx.drawImage(img, startX, startY, size, size, 0, 0, 1080, 1080);

      canvas.toBlob(
        (blob) => {
          if (!blob) return reject("Gagal memproses gambar");
          const newFile = new File(
            [blob],
            file.name.replace(/\.[^/.]+$/, ".jpg"),
            {
              type: "image/jpeg",
              lastModified: Date.now(),
            },
          );
          resolve(newFile);
        },
        "image/jpeg",
        0.9,
      );
    };
    img.onerror = reject;
  });
};

export function PenuturContainer() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [inputNama, setInputNama] = useState("");
  const [inputBio, setInputBio] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hapusFotoLama, setHapusFotoLama] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [penuturList, setPenuturList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchPenutur = async () => {
    setIsLoading(true);
    const data = await getSemuaPenutur();
    setPenuturList(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchPenutur();
  }, []);

  const filteredList = penuturList.filter((penutur) =>
    penutur.nama.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const sortedList = [...filteredList].sort((a, b) => {
    if (sortOrder === "desc") {
      return b._count.karya - a._count.karya;
    } else {
      return a._count.karya - b._count.karya;
    }
  });

  const totalPages = Math.ceil(sortedList.length / itemsPerPage);
  const paginatedList = sortedList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const openAddModal = () => {
    setIsEditMode(false);
    setSelectedId(null);
    setInputNama("");
    setInputBio("");
    setPhotoPreview(null);
    setPhotoFile(null);
    setHapusFotoLama(false);
    setIsModalOpen(true);
  };

  const openEditModal = (penutur: any) => {
    setIsEditMode(true);
    setSelectedId(penutur.id);
    setInputNama(penutur.nama);
    setInputBio(penutur.bioSingkat || "");
    setPhotoPreview(penutur.fotoUrl || null);
    setPhotoFile(null);
    setHapusFotoLama(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setInputNama("");
    setInputBio("");
    setPhotoPreview(null);
    setPhotoFile(null);
    setSelectedId(null);
  };

  const handleImageSelection = async (file: File) => {
    setIsProcessingImage(true);
    setHapusFotoLama(false);
    try {
      const resizedFile = await cropAndResizeTo1080(file);
      setPhotoFile(resizedFile);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(resizedFile);
    } catch (err) {
      console.error("Gagal memotong gambar:", err);
      alert("Terjadi kesalahan saat memproses gambar.");
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageSelection(file);
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    setPhotoFile(null);
    setHapusFotoLama(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    if (photoFile) formData.set("foto", photoFile);
    if (hapusFotoLama) formData.append("hapusFotoLama", "true");

    let result;
    if (isEditMode && selectedId) {
      result = await editPenuturAction(selectedId, formData);
    } else {
      result = await tambahPenuturAction(formData);
    }

    if (result.success) {
      setIsSubmitting(false);
      closeModal();
      fetchPenutur();
    } else {
      alert("Terjadi kesalahan saat menyimpan data.");
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, nama: string) => {
    const isConfirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus penutur "${nama}"?`,
    );
    if (isConfirmed) {
      const result = await hapusPenuturAction(id);
      if (result.success) {
        fetchPenutur();
      } else {
        alert(
          "Gagal menghapus data. Pastikan penutur tidak memiliki karya terikat.",
        );
      }
    }
  };

  return (
    <>
      {/* HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-[30px] border-b-2 border-[#262626] pb-4 gap-4">
        <div>
          <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
            Direktori Penutur.
          </h1>
          <p className="mt-1 text-xs text-[#888888]">
            Kelola basis data penulis, biodata, dan jejak karya mereka.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#ccff00] bg-[#ccff00] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] transition-all hover:bg-[#bde600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Tambah Penutur
        </button>
      </header>

      {/* TOOLBAR PENCARIAN */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center mb-[20px] gap-[15px]">
        <div className="flex w-full md:max-w-[400px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]"
            placeholder="Cari nama penutur..."
          />
          <button className="p-[10px_20px] bg-[#333] border-2 border-[#333] border-l-0 text-[#f4f4f0] font-bold shrink-0">
            CARI
          </button>
        </div>
        <div className="text-[0.8rem] md:text-[0.85rem] text-[#888888] w-full md:w-auto text-left md:text-right">
          Total <strong className="text-white">{sortedList.length}</strong>{" "}
          Penutur Terdaftar
        </div>
      </div>

      {/* TABEL DIREKTORI (RESPONSIF KARTU) */}
      <div className="bg-transparent md:bg-[#111111] border-0 md:border-2 md:border-[#2b2b2b] mb-[30px]">
        <table className="w-full border-collapse text-left">
          <thead className="hidden md:table-header-group bg-[#161616]">
            <tr>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] border-b-2 border-[#333]">
                Identitas Penutur
              </th>
              <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#888888] border-b-2 border-[#333]">
                Biodata
              </th>
              <th
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#ccff00] border-b-2 border-[#333] cursor-pointer hover:bg-[#111] transition-colors"
                onClick={() =>
                  setSortOrder(sortOrder === "desc" ? "asc" : "desc")
                }
              >
                Total Karya {sortOrder === "desc" ? "↓" : "↑"}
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
                  colSpan={4}
                  className="block md:table-cell p-[40px] text-center border-b border-[#222]"
                >
                  <p className="font-mono text-[#ccff00] text-[0.9rem] uppercase animate-pulse">
                    Memuat Data...
                  </p>
                </td>
              </tr>
            ) : paginatedList.length > 0 ? (
              paginatedList.map((penutur) => (
                <tr
                  key={penutur.id}
                  className="block md:table-row bg-[#111] md:bg-transparent border-2 md:border-0 border-[#333] md:border-b-2 md:border-b-[#222222] mb-[15px] md:mb-0 hover:bg-[#161616] transition-colors"
                >
                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <div className="font-serif text-[1.2rem] md:text-[1.3rem] font-bold text-[#f4f4f0] leading-tight">
                      {penutur.nama}
                    </div>
                    <div className="font-sans text-[0.85rem] text-[#aaa] mt-[5px]">
                      ID: {penutur.id.slice(0, 8)}...
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2 block mb-[5px]">
                      Biodata:
                    </span>
                    <div className="font-sans text-[0.9rem] text-[#aaa] line-clamp-2 md:max-w-xs">
                      {penutur.bioSingkat || "Tidak ada biodata."}
                    </div>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] border-b border-[#222] md:border-none">
                    <span className="md:hidden text-[#888888] text-[0.75rem] uppercase font-bold mr-2">
                      Karya:
                    </span>
                    <strong className="text-white text-[1.1rem]">
                      {penutur._count?.karya || 0}
                    </strong>{" "}
                    <span className="text-[#aaa] hidden md:inline">Karya</span>
                  </td>

                  <td className="block md:table-cell p-[15px] md:p-[20px] text-left md:text-right flex md:table-cell gap-2 mt-2 md:mt-0">
                    <button
                      onClick={() => openEditModal(penutur)}
                      className="inline-block flex-1 border-2 border-[#333333] bg-[#161616] px-3 py-1.5 text-center text-xs font-bold text-[#f4f4f0] transition-colors hover:border-[#ccff00] hover:text-[#ccff00] md:mr-2 md:flex-none"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(penutur.id, penutur.nama)}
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
                    Data tidak ditemukan
                  </p>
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
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                currentPage === page
                  ? "bg-[#ccff00] text-[#0a0a0a] border-[#ccff00]"
                  : "bg-[#111111] text-[#aaa] border-[#444] hover:bg-[#333]"
              }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="bg-[#111111] text-[#aaa] border border-[#444] p-[8px_12px] md:p-[8px_14px] font-sans text-[0.75rem] md:text-[0.85rem] font-bold transition-all disabled:opacity-40 enabled:hover:bg-[#333]"
          >
            Berikutnya
          </button>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT PENUTUR */}
      {isModalOpen && (
        <div className="fixed inset-0 w-full h-[100dvh] bg-black/80 backdrop-blur-sm z-[1000] flex justify-center items-center p-[10px] md:p-5 opacity-100 transition-opacity">
          <div className="bg-[#111111] border-2 border-[#ccff00] w-full max-w-[600px] max-h-[95vh] md:max-h-[90vh] overflow-y-auto shadow-[8px_8px_0px_#1e1e1e] animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="p-[15px_20px] md:p-[20px_25px] border-b-2 border-dashed border-[#333] flex justify-between items-center sticky top-0 bg-[#111111] z-10">
              <h3 className="font-serif text-[1.2rem] md:text-[1.5rem] font-black text-[#ccff00]">
                {isEditMode ? "Edit Data Penutur" : "Tambah Penutur Baru"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="bg-none border-none text-[#aaa] text-[1.5rem] cursor-pointer font-sans hover:text-[#ff5555]"
              >
                ✕
              </button>
            </div>

            <div className="p-[20px] md:p-[25px]">
              <form onSubmit={handleSubmit} className="space-y-[20px]">
                <div>
                  <label className="block text-[0.8rem] md:text-[0.85rem] font-bold uppercase text-[#aaa] mb-[8px]">
                    Nama Lengkap / Pena
                  </label>
                  <input
                    type="text"
                    name="nama"
                    value={inputNama}
                    onChange={(e) => setInputNama(e.target.value)}
                    required
                    className="w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]"
                    placeholder="Contoh: Bumi P. Anugrah"
                  />
                </div>

                <div>
                  <label className="block text-[0.8rem] md:text-[0.85rem] font-bold uppercase text-[#aaa] mb-[8px]">
                    Foto Profil
                  </label>
                  <div
                    className={`border-2 border-dashed p-[10px] md:p-[15px] flex flex-col sm:flex-row gap-[15px] md:gap-[20px] items-center mt-[5px] transition-all
                      ${isDragging ? "border-[#7000ff] bg-[#1a1525]" : "border-[#555] bg-[#0a0a0a]"}
                    `}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file && file.type.startsWith("image/")) {
                        handleImageSelection(file);
                      }
                    }}
                  >
                    <div className="relative w-[80px] h-[80px] bg-[#222] border-2 border-[#555] flex justify-center items-center overflow-hidden shrink-0 group mx-auto sm:mx-0">
                      {isProcessingImage ? (
                        <span className="text-[#ccff00] text-[0.6rem] font-bold animate-pulse text-center">
                          MEMOTONG...
                        </span>
                      ) : photoPreview ? (
                        <>
                          <img
                            src={photoPreview}
                            alt="Preview"
                            className="w-full h-full object-cover grayscale"
                          />
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="absolute inset-0 bg-black/60 text-[#ccff00] flex items-center justify-center text-2xl font-bold opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                            title="Hapus Foto"
                          >
                            ✕
                          </button>
                        </>
                      ) : (
                        <span className="text-[#888888] text-[0.7rem] font-bold">
                          KOSONG
                        </span>
                      )}
                    </div>

                    <div className="flex-grow w-full text-center sm:text-left">
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          !isProcessingImage && fileInputRef.current?.click()
                        }
                        disabled={isProcessingImage}
                        className="w-full sm:w-auto inline-block bg-[#222] border-2 border-[#555] text-[#f4f4f0] p-[10px_15px] md:p-[8px_15px] font-sans text-[0.8rem] md:text-[0.85rem] font-bold cursor-pointer transition-all uppercase disabled:opacity-50 enabled:hover:bg-[#ccff00] enabled:hover:text-[#0a0a0a] enabled:hover:border-[#ccff00]"
                      >
                        {photoPreview ? "Ganti Foto" : "Pilih Foto"}
                      </button>
                      <small className="text-[#888888] text-[0.7rem] md:text-[0.75rem] mt-[8px] block leading-tight">
                        Klik tombol, atau tarik file ke kotak ini. Otomatis
                        terpotong 1080x1080.
                      </small>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[0.8rem] md:text-[0.85rem] font-bold uppercase text-[#aaa] mb-[8px]">
                    Biodata Singkat
                  </label>
                  <textarea
                    name="bioSingkat"
                    value={inputBio}
                    onChange={(e) => setInputBio(e.target.value)}
                    className="w-full min-h-[120px] resize-y p-[12px_15px] bg-[#0a0a0a] border-2 border-[#333] text-[#f4f4f0] font-sans text-[0.9rem] md:text-[1rem] outline-none focus:border-[#ccff00]"
                    placeholder="Tuliskan latar belakang sang penulis..."
                  ></textarea>
                </div>

                <div className="pt-[20px] border-t-2 border-dashed border-[#333] flex flex-col-reverse sm:flex-row justify-end gap-[10px]">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-full sm:w-auto bg-transparent border border-[#555] text-[#f4f4f0] p-[10px_15px] md:p-[6px_12px] font-sans text-[0.8rem] font-bold cursor-pointer transition-all hover:bg-[#f4f4f0] hover:text-[#0a0a0a]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingImage || isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#ccff00] bg-[#ccff00] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] shadow-[3px_3px_0px_#ffffff] transition-all hover:bg-[#bde600] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 sm:w-auto"
                  >
                    {isSubmitting
                      ? "Menyimpan..."
                      : isEditMode
                        ? "Perbarui Data"
                        : "Simpan Data"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
