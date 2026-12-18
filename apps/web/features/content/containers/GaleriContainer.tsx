"use client";

import { useState, useEffect, useRef } from "react";
import {
  tambahIlustrasiBaru,
  hapusIlustrasi,
  getGaleriData,
  editDataIlustrasi,
} from "@/features/content/actions/galeri";

export function GaleriContainer() {
  const [ilustrasiList, setIlustrasiList] = useState<any[]>([]);
  const [penuturList, setPenuturList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // State untuk area Drag & Drop
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // State untuk fitur Edit
  const [editItem, setEditItem] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    const data = await getGaleriData();
    setIlustrasiList(data.ilustrasi);
    setPenuturList(data.penutur);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- LOGIKA DRAG & DROP ---
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  // --- LOGIKA SUBMIT FORM ---
  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return alert("Pilih atau tarik gambar terlebih dahulu!");

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    formData.set("file", file); // Memasukkan file dari state secara paksa

    const res = await tambahIlustrasiBaru(formData);
    if (res.success) {
      setFile(null);
      formRef.current?.reset();
      await loadData();
    } else {
      alert(res.message);
    }
    setIsUploading(false);
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsEditing(true);
    const formData = new FormData(e.currentTarget);
    const res = await editDataIlustrasi(formData);

    if (res.success) {
      setEditItem(null);
      await loadData();
    } else {
      alert(res.message || "Gagal mengedit gambar");
    }
    setIsEditing(false);
  };

  const handleDelete = async (id: string, url: string) => {
    if (!confirm("Yakin ingin menghapus ilustrasi ini secara permanen?"))
      return;
    const res = await hapusIlustrasi(id, url);
    if (!res.success) alert(res.message);
    await loadData();
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center font-serif text-sm italic text-[#aaaaaa]">
        Memuat data galeri...
      </div>
    );
  }

  return (
    <div className="text-[#f4f4f0]">
      <div className="mb-8 border-b-2 border-[#262626] pb-4">
        <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
          Bank Gambar.
        </h1>
        <p className="mt-1 text-xs text-[#888888]">
          Kelola aset ilustrasi Sastra Serkap.
        </p>
      </div>

      {/* FORM UNGGAH KECIL (DENGAN DRAG & DROP) */}
      <div className="bg-[#111111] p-6 border-2 border-[#2b2b2b] mb-8">
        <h2 className="text-lg font-bold mb-5 text-white flex items-center gap-2 uppercase tracking-widest font-sans">
          <span className="text-[#ccff00] text-xl">↑</span> Unggah Ilustrasi
          Baru
        </h2>

        <form
          ref={formRef}
          onSubmit={handleUpload}
          className="flex flex-col md:flex-row gap-5 items-end font-sans"
        >
          <div className="flex flex-col flex-1 w-full min-w-[220px]">
            <label className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
              Pilih File Gambar
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed flex flex-col items-center justify-center transition-all h-[42px] px-3 ${
                dragActive
                  ? "border-[#ccff00] bg-[#ccff00]/10"
                  : "border-[#333333] bg-[#181818] hover:border-[#888888]"
              }`}
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="file-upload"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {file ? (
                <div className="flex items-center justify-between w-full h-full">
                  <span className="text-xs text-[#ccff00] truncate font-mono max-w-[150px]">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setFile(null);
                    }}
                    className="text-red-500 hover:text-red-400 text-sm font-bold ml-2"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex items-center justify-center w-full h-full text-xs text-[#888888]"
                >
                  {dragActive ? (
                    "Lepaskan gambar..."
                  ) : (
                    <>
                      Tarik file atau{" "}
                      <span className="text-white font-bold ml-1 border-b border-white">
                        Klik di sini
                      </span>
                    </>
                  )}
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-col flex-1 w-full">
            <label className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
              Judul / Alt Text
            </label>
            <input
              type="text"
              name="altText"
              placeholder="Contoh: Lukisan abstrak merah..."
              className="block w-full border-2 border-[#333333] p-2 text-sm bg-[#181818] text-white outline-none focus:border-[#ccff00]"
            />
          </div>

          <div className="flex flex-col flex-1 w-full">
            <label className="text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
              Ilustrator (Opsional)
            </label>
            <select
              name="ilustratorId"
              className="block w-full border-2 border-[#333333] p-2 text-sm bg-[#181818] text-white outline-none focus:border-[#ccff00]"
            >
              <option value="" className="text-[#888888]">
                -- Tanpa Ilustrator --
              </option>
              {penuturList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isUploading || !file}
            className="w-full md:w-auto bg-[#ccff00] text-[#0a0a0a] font-bold uppercase tracking-wider px-6 hover:bg-[#bde600] transition-colors h-[42px] disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {isUploading ? "..." : "Simpan"}
          </button>
        </form>
      </div>

      {/* GRID GALERI GAMBAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {ilustrasiList.map((item) => (
          <div
            key={item.id}
            className="border-2 border-[#2b2b2b] overflow-hidden bg-[#111111] group relative hover:border-[#ccff00] transition-colors"
          >
            <div className="relative h-48 w-full bg-[#181818]">
              <img
                src={item.url}
                alt={item.altText || "Ilustrasi"}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
              />
            </div>
            {/* Latar Belakang Gelap, Tulisan Terang (Fix) */}
            <div className="p-3 border-t-2 border-[#2b2b2b]">
              <p
                className="text-sm font-bold text-white truncate font-sans"
                title={item.altText || "Tanpa Judul"}
              >
                {item.altText || "Tanpa Judul"}
              </p>
              <p className="text-xs text-[#888888] mt-1 font-mono truncate">
                Oleh: {item.ilustrator?.nama || "Arsip Sastra Serkap"}
              </p>
            </div>

            {/* Tombol Aksi (Muncul Saat Hover) */}
            <div className="absolute top-2 right-2 flex gap-2 transition-opacity md:opacity-0 md:focus-within:opacity-100 md:group-hover:opacity-100">
              <button
                onClick={() => setEditItem(item)}
                className="bg-black/80 text-white p-2 rounded hover:text-[#ccff00] border border-[#2b2b2b]"
                title="Edit Data"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button
                onClick={() => handleDelete(item.id, item.url)}
                className="bg-black/80 text-white p-2 rounded hover:text-red-500 border border-[#2b2b2b]"
                title="Hapus Gambar"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18"></path>
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* POP-UP MODAL EDIT */}
      {editItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#111111] border-2 border-[#2b2b2b] w-full max-w-md shadow-[8px_8px_0px_#1e1e1e] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b-2 border-[#2b2b2b] flex justify-between items-center bg-[#181818]">
              <h3 className="font-bold text-lg text-white font-sans uppercase tracking-widest">
                Edit Ilustrasi
              </h3>
              <button
                onClick={() => setEditItem(null)}
                className="text-[#888888] hover:text-white font-bold text-xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEdit} className="p-6 space-y-5 font-sans">
              <input type="hidden" name="id" value={editItem.id} />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
                  Judul / Alt Text
                </label>
                <input
                  type="text"
                  name="altText"
                  defaultValue={editItem.altText}
                  className="w-full border-2 border-[#333333] p-3 bg-[#181818] text-white outline-none focus:border-[#ccff00]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-2">
                  Ilustrator
                </label>
                <select
                  name="ilustratorId"
                  defaultValue={editItem.ilustratorId || ""}
                  className="w-full border-2 border-[#333333] p-3 bg-[#181818] text-white outline-none focus:border-[#ccff00]"
                >
                  <option value="">-- Tanpa Ilustrator --</option>
                  {penuturList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t-2 border-[#2b2b2b]">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-5 py-2 font-bold uppercase text-sm tracking-wider text-[#aaaaaa] hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isEditing}
                  className="px-5 py-2 bg-[#ccff00] text-[#0a0a0a] font-bold uppercase tracking-wider text-sm hover:bg-[#bde600] disabled:opacity-50"
                >
                  {isEditing ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
