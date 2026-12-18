"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  simpanTulisan,
  editTulisan,
  getDaftarPenutur,
  getKaryaById,
  getDaftarEdisi,
} from "@/features/content/actions/karya";

// IMPORT TIPTAP
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

function EditorForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const modeRedaksi = searchParams.get("mode") === "redaksi";
  const isEditMode = !!editId;

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [judul, setJudul] = useState("");
  const [rubrik, setRubrik] = useState(
    modeRedaksi ? "DARI_REDAKSI" : "TUTURAN_PANJANG",
  );
  const [penulis, setPenulis] = useState(modeRedaksi ? "Dari Redaksi" : "");
  const [edisiId, setEdisiId] = useState("");
  const [hapusGambarLama, setHapusGambarLama] = useState(false);

  // STATE UNTUK BANK GAMBAR (GALERI)
  const [ilustrasiTerpilih, setIlustrasiTerpilih] = useState<{
    id: string;
    url: string;
  } | null>(null);
  const [isGaleriOpen, setIsGaleriOpen] = useState(false);
  const [galeri, setGaleri] = useState<any[]>([]);
  const [isLoadingGaleri, setIsLoadingGaleri] = useState(false);

  const [initialKonten, setInitialKonten] = useState("");
  const [dbPenuturList, setDbPenuturList] = useState<
    { id: string; nama: string }[]
  >([]);
  const [dbEdisiList, setDbEdisiList] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // INISIALISASI TIPTAP
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      // StarterKit v3 sudah membawa Underline.
      StarterKit,
      Subscript,
      Superscript,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "w-full min-h-[400px] p-6 outline-none max-w-none prose prose-zinc bg-[#f0ede6] text-[#111111] font-serif",
      },
    },
  });

  useEffect(() => {
    async function fetchInitialData() {
      const [penuturData, edisiData] = await Promise.all([
        getDaftarPenutur(),
        getDaftarEdisi(),
      ]);
      setDbPenuturList(penuturData);
      setDbEdisiList(edisiData);

      if (editId) {
        const karya = await getKaryaById(editId);
        if (karya) {
          setJudul(karya.judul);
          setRubrik(karya.rubrik);
          setPenulis(karya.penutur?.nama || "Dari Redaksi");
          setEdisiId(karya.edisiId || "");

          // Tampilkan gambar lama jika ada
          if (karya.ilustrasiUrl) {
            setIlustrasiTerpilih({ id: "", url: karya.ilustrasiUrl });
          }

          setInitialKonten(karya.isiKarya);
        }
        setIsLoading(false);
      }
    }
    fetchInitialData();
  }, [editId]);

  // Masukkan konten awal ke Tiptap jika dalam mode Edit
  useEffect(() => {
    if (editor && initialKonten && !isLoading) {
      editor.commands.setContent(initialKonten);
    }
  }, [editor, initialKonten, isLoading]);

  const filteredPenutur = dbPenuturList.filter(
    (p) =>
      p.nama.toLowerCase().includes(penulis.toLowerCase()) &&
      penulis.length > 0,
  );

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [penulis]);

  const handleRubrikChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedRubrik = e.target.value;
    setRubrik(selectedRubrik);
    if (selectedRubrik === "DARI_REDAKSI") {
      setPenulis("Dari Redaksi");
      setShowDropdown(false);
    } else if (penulis === "Dari Redaksi") {
      setPenulis("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || filteredPenutur.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredPenutur.length - 1 ? prev + 1 : prev,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && filteredPenutur[highlightedIndex]) {
        setPenulis(filteredPenutur[highlightedIndex].nama);
        setShowDropdown(false);
      }
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  // FUNGSI MEMBUKA MODAL BANK GAMBAR
  const bukaGaleri = async () => {
    setIsGaleriOpen(true);
    if (galeri.length === 0) {
      setIsLoadingGaleri(true);
      try {
        const res = await fetch("/api/ilustrasi");
        const data = await res.json();
        setGaleri(data);
      } catch (error) {
        console.error("Gagal muat gambar", error);
      } finally {
        setIsLoadingGaleri(false);
      }
    }
  };

  const pilihGambar = (id: string, url: string) => {
    setIlustrasiTerpilih({ id, url });
    setHapusGambarLama(false);
    setIsGaleriOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const isValidPenutur =
      penulis === "Dari Redaksi" ||
      dbPenuturList.some((p) => p.nama.toLowerCase() === penulis.toLowerCase());

    if (!isValidPenutur) {
      alert(
        "Peringatan: Nama penutur tidak terdaftar! Harap pilih dari rekomendasi dropdown.",
      );
      setIsSubmitting(false);
      return;
    }

    const kontenHTML = editor ? editor.getHTML() : "";
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement;
    const actionType = submitter.value;

    const formData = new FormData();
    formData.append("judul", judul);
    formData.append("rubrik", rubrik);
    formData.append("penulis", penulis);
    formData.append("kontenHTML", kontenHTML);
    formData.append("actionType", actionType);
    formData.append("slugBase", generateSlug(judul));

    if (hapusGambarLama) {
      formData.append("hapusGambarLama", "true");
    }

    if (edisiId && edisiId.trim() !== "") {
      formData.append("edisiId", edisiId);
    }

    // Hanya kirim ID Gambar jika ada (Tidak ada lagi upload file mentah di sini)
    if (ilustrasiTerpilih && ilustrasiTerpilih.id) {
      formData.append("ilustrasiId", ilustrasiTerpilih.id);
    }

    const result =
      isEditMode && editId
        ? await editTulisan(editId, formData)
        : await simpanTulisan(formData);

    if (result.success) {
      router.push(rubrik === "DARI_REDAKSI" ? "/dashboard/konten/redaksi" : "/dashboard/konten");
    } else {
      alert(result.message || "Gagal menyimpan karya.");
      setIsSubmitting(false);
    }
  };

  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (isLoading) {
    return (
      <div className="py-24 text-center font-serif text-sm italic text-[#aaaaaa]">
        Memuat data editor...
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-4xl text-[#f4f4f0]">
      <header className="mb-8 border-b-2 border-[#262626] pb-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-block text-[#888888] font-sans text-[0.85rem] font-bold uppercase tracking-widest hover:text-[#ccff00] transition-colors mb-[15px] cursor-pointer bg-transparent border-none"
        >
          ← KEMBALI
        </button>
        <h1 className="font-serif italic text-3xl sm:text-4xl font-black tracking-tight text-white">
          {isEditMode ? "Edit Karya." : "Tambah Karya Baru."}
        </h1>
        <p className="mt-1 text-xs text-[#888888]">
          Sistem input redaksional — {today}
        </p>
      </header>

      <form className="space-y-8" onSubmit={handleSubmit}>
        <div className={`space-y-8 ${isPreviewMode ? "hidden" : "block"}`}>
          {/* AREA PILIH ILUSTRASI DARI BANK GAMBAR */}
          <div className="w-full">
            <label className="block text-sm font-bold uppercase tracking-widest text-[#888888] mb-3 font-sans">
              Ilustrasi Karya (Opsional)
            </label>

            {ilustrasiTerpilih ? (
              <div className="relative inline-block group">
                <img
                  src={ilustrasiTerpilih.url}
                  alt="Preview Ilustrasi"
                  className="max-h-[300px] w-auto mx-auto object-cover border-2 border-[#333333] pointer-events-none shadow-[4px_4px_0px_#1e1e1e]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setIlustrasiTerpilih(null);
                    setHapusGambarLama(true);
                  }}
                  className="absolute top-2 right-2 bg-black text-[#ccff00] px-4 py-2 text-xs font-bold border-2 border-[#ccff00] opacity-0 group-hover:opacity-100 transition-opacity shadow-[4px_4px_0px_rgba(204,255,0,1)] hover:bg-zinc-800 uppercase tracking-widest"
                  title="Hapus Gambar"
                >
                  Hapus / Ganti
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={bukaGaleri}
                className="w-full py-10 border-2 border-dashed border-[#333333] hover:border-[#ccff00] hover:bg-[#161616] transition-all text-[#888888] hover:text-[#ccff00] font-sans font-bold uppercase tracking-widest"
              >
                + Buka Bank Gambar
              </button>
            )}
          </div>

          {/* INPUT FORM (JUDUL, RUBRIK, PENUTUR) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
            <div>
              <input
                type="text"
                placeholder="Judul Tuturan"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                required
                className="w-full border-b-2 border-[#333333] py-3 focus:border-[#ccff00] outline-none bg-transparent transition-colors text-xl font-bold placeholder:font-normal"
              />
              {judul && (
                <p className="font-mono text-[0.75rem] text-[#888888] mt-2">
                  Tautan SEO:{" "}
                  <span className="text-[#f4f4f0] font-bold">
                    /{rubrik.toLowerCase().replace(/_/g, "-")}/
                    {generateSlug(judul)}
                  </span>
                </p>
              )}
            </div>

            <select
              value={rubrik}
              onChange={handleRubrikChange}
              className="w-full border-b-2 border-[#333333] py-3 focus:border-[#ccff00] outline-none bg-[#0a0a0a] transition-colors cursor-pointer uppercase text-sm font-bold text-[#cccccc] self-start"
            >
              <option value="TUTURAN_PANJANG">Tuturan Panjang</option>
              <option value="SYAIR">Syair</option>
              <option value="TUTUR_PANDANG">Tutur Pandang</option>
              <option value="DARI_REDAKSI">Dari Redaksi</option>
            </select>

            <select
              value={edisiId}
              onChange={(e) => setEdisiId(e.target.value)}
              className="w-full border-b-2 border-[#333333] py-3 focus:border-[#ccff00] outline-none bg-[#0a0a0a] transition-colors cursor-pointer uppercase text-sm font-bold text-[#cccccc]"
            >
              <option value="">-- PILIH EDISI (OPSIONAL) --</option>
              {dbEdisiList.map((edisi) => (
                <option key={edisi.id} value={edisi.id}>
                  Edisi {edisi.nomorEdisi} - {edisi.temaJudul}
                </option>
              ))}
            </select>

            <div className="relative">
              <input
                type="text"
                placeholder="Cari & Pilih Nama Penutur..."
                value={penulis}
                readOnly={rubrik === "DARI_REDAKSI"}
                onChange={(e) => {
                  if (rubrik !== "DARI_REDAKSI") {
                    setPenulis(e.target.value);
                    setShowDropdown(true);
                  }
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                required
                className={`w-full border-b-2 py-3 outline-none transition-colors ${
                  rubrik === "DARI_REDAKSI"
                    ? "border-transparent text-[#888888] cursor-not-allowed font-bold"
                    : "border-[#333333] focus:border-[#ccff00] bg-transparent"
                }`}
              />

              {showDropdown &&
                filteredPenutur.length > 0 &&
                rubrik !== "DARI_REDAKSI" && (
                  <ul className="absolute left-0 right-0 top-full mt-1 bg-[#181818] border-2 border-[#333333] z-50 max-h-[200px] overflow-y-auto shadow-[4px_4px_0px_#1e1e1e]">
                    {filteredPenutur.map((p, index) => (
                      <li
                        key={p.id}
                        onClick={() => {
                          setPenulis(p.nama);
                          setShowDropdown(false);
                        }}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        className={`p-[10px_15px] cursor-pointer font-sans text-[0.9rem] border-b border-[#262626] last:border-none ${
                          highlightedIndex === index
                            ? "bg-[#262626] font-bold"
                            : "hover:bg-[#0d0d0d]"
                        }`}
                      >
                        {p.nama}
                      </li>
                    ))}
                  </ul>
                )}
            </div>

            <input
              type="text"
              value={today}
              disabled
              className="w-full border-b-2 border-[#333333] py-3 bg-transparent opacity-60 cursor-not-allowed font-mono text-sm"
            />
          </div>

          {/* AREA TIPTAP EDITOR TEKS */}
          <div className="border border-[#333333] overflow-hidden font-sans">
            {editor && (
              <div className="bg-[#0d0d0d] p-2 flex gap-1 border-b border-[#333333] flex-wrap items-center">
                <button
                  title="Urungkan (Undo)"
                  type="button"
                  onClick={() => editor.chain().focus().undo().run()}
                  disabled={!editor.can().undo()}
                  className="px-2 py-1 hover:bg-[#262626] rounded font-bold text-[#888888] transition-colors disabled:opacity-30"
                >
                  ↶
                </button>
                <button
                  title="Ulangi (Redo)"
                  type="button"
                  onClick={() => editor.chain().focus().redo().run()}
                  disabled={!editor.can().redo()}
                  className="px-2 py-1 hover:bg-[#262626] rounded font-bold text-[#888888] transition-colors disabled:opacity-30"
                >
                  ↷
                </button>
                <div className="w-px h-6 bg-[#333333] mx-1"></div>

                <select
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "P")
                      editor.chain().focus().setParagraph().run();
                    else if (val.startsWith("H")) {
                      // @ts-ignore
                      editor
                        .chain()
                        .focus()
                        .toggleHeading({ level: parseInt(val.slice(1)) as any })
                        .run();
                    }
                    e.target.value = "";
                  }}
                  className="p-1 border border-[#333333] rounded text-sm bg-[#181818] cursor-pointer outline-none hover:border-[#ccff00] transition-colors"
                  title="Ubah Ukuran Teks (Heading)"
                >
                  <option value="">Ukuran Teks...</option>
                  <option value="H1">Judul Utama (H1)</option>
                  <option value="H2">Sub-judul (H2)</option>
                  <option value="H3">Sub-judul Kecil (H3)</option>
                  <option value="P">Teks Normal (Paragraf)</option>
                </select>
                <div className="w-px h-6 bg-[#333333] mx-1"></div>

                <button
                  title="Tebal (Bold)"
                  type="button"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold transition-colors ${editor.isActive("bold") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  B
                </button>
                <button
                  title="Miring (Italic)"
                  type="button"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  className={`w-8 h-8 flex items-center justify-center rounded italic font-serif transition-colors ${editor.isActive("italic") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  I
                </button>
                <button
                  title="Garis Bawah (Underline)"
                  type="button"
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                  className={`w-8 h-8 flex items-center justify-center rounded underline transition-colors ${editor.isActive("underline") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  U
                </button>
                <button
                  title="Coret (Strikethrough)"
                  type="button"
                  onClick={() => editor.chain().focus().toggleStrike().run()}
                  className={`w-8 h-8 flex items-center justify-center rounded line-through transition-colors ${editor.isActive("strike") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  S
                </button>
                <div className="w-px h-6 bg-[#333333] mx-1"></div>

                <button
                  title="Subscript"
                  type="button"
                  onClick={() => editor.chain().focus().toggleSubscript().run()}
                  className={`w-8 h-8 flex items-center justify-center rounded text-sm transition-colors ${editor.isActive("subscript") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  X<sub className="text-[10px]">2</sub>
                </button>
                <button
                  title="Superscript"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().toggleSuperscript().run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded text-sm transition-colors ${editor.isActive("superscript") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  X<sup className="text-[10px]">2</sup>
                </button>
                <div className="w-px h-6 bg-[#333333] mx-1"></div>

                <button
                  title="Kutipan (Blockquote)"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().toggleBlockquote().run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded font-serif font-bold text-lg transition-colors ${editor.isActive("blockquote") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  "
                </button>
                <button
                  title="Daftar Titik"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded text-xl transition-colors ${editor.isActive("bulletList") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  •
                </button>
                <button
                  title="Daftar Angka"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().toggleOrderedList().run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded text-sm font-bold transition-colors ${editor.isActive("orderedList") ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  1.
                </button>
                <div className="w-px h-6 bg-[#333333] mx-1"></div>

                <button
                  title="Rata Kiri"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("left").run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold transition-colors ${editor.isActive({ textAlign: "left" }) ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  ←
                </button>
                <button
                  title="Rata Tengah"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("center").run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold transition-colors ${editor.isActive({ textAlign: "center" }) ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  ↔
                </button>
                <button
                  title="Rata Kanan"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("right").run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold transition-colors ${editor.isActive({ textAlign: "right" }) ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  →
                </button>
                <button
                  title="Rata Kanan Kiri"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().setTextAlign("justify").run()
                  }
                  className={`w-8 h-8 flex items-center justify-center rounded font-bold transition-colors ${editor.isActive({ textAlign: "justify" }) ? "bg-[#ccff00] text-[#0a0a0a]" : "hover:bg-[#262626]"}`}
                >
                  ≡
                </button>
                <div className="mx-1 flex-grow"></div>

                <button
                  title="Bersihkan Semua Format"
                  type="button"
                  onClick={() =>
                    editor.chain().focus().clearNodes().unsetAllMarks().run()
                  }
                  className="px-3 py-1 hover:bg-[#2a1111] hover:text-[#ff7777] rounded font-bold text-[#ff5555] text-xs tracking-wider transition-colors"
                >
                  ✕ HAPUS FORMAT
                </button>
              </div>
            )}
            <EditorContent editor={editor} />
          </div>
        </div>

        <div
          className={`${isPreviewMode ? "block" : "hidden"} border-t-2 border-[#333333] pt-8`}
        >
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#888888] mb-4 font-sans">
            Pratinjau Tulisan
          </h2>
          {ilustrasiTerpilih && (
            <img
              src={ilustrasiTerpilih.url}
              alt="Ilustrasi"
              className="w-full max-w-[500px] aspect-square object-cover mb-8 mx-auto"
            />
          )}
          <h1 className="font-serif italic text-4xl mb-4 font-bold">
            {judul || "Tanpa Judul"}
          </h1>
          <div className="font-sans text-lg text-[#cccccc] mb-8 border-b pb-4 uppercase text-sm font-bold tracking-wider">
            Oleh: {penulis || "Anonim"} | Rubrik: {rubrik.replace("_", " ")}
            {edisiId &&
              ` | Edisi: ${dbEdisiList.find((e) => e.id === edisiId)?.nomorEdisi || ""}`}
          </div>
          <div
            className="prose prose-lg prose-zinc max-w-none bg-[#f0ede6] p-6 font-serif text-[#111111] md:p-10"
            dangerouslySetInnerHTML={{
              __html: editor ? editor.getHTML() : "",
            }}
          />
        </div>

        <div
          className={`flex flex-wrap gap-4 pt-8 ${isPreviewMode ? "hidden" : "flex"}`}
        >
          <button
            type="button"
            onClick={() => setIsPreviewMode(true)}
            className="border-2 border-[#333333] bg-[#111111] text-[#f4f4f0] px-6 py-2.5 text-xs font-bold hover:border-[#ccff00] hover:text-[#ccff00] transition-colors font-sans uppercase tracking-widest"
          >
            Pratinjau
          </button>
          <button
            type="submit"
            name="action"
            value="DRAFT"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-xs border-2 border-[#333333] font-bold hover:bg-[#0d0d0d] font-sans uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "MENYIMPAN..." : "Simpan Draf"}
          </button>
        </div>

        <div
          className={`flex flex-wrap gap-4 pt-8 ${isPreviewMode ? "flex" : "hidden"}`}
        >
          <button
            type="submit"
            name="action"
            value="PUBLISHED"
            disabled={isSubmitting}
            className="border-2 border-[#ccff00] bg-[#ccff00] text-[#0a0a0a] px-6 py-2.5 text-xs font-bold hover:bg-[#bde600] transition-colors shadow-[3px_3px_0px_#ffffff] font-sans uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "MENYIMPAN..." : "Terbitkan"}
          </button>
          <button
            type="button"
            onClick={() => setIsPreviewMode(false)}
            className="px-6 py-2.5 text-xs border-2 border-[#333333] font-bold hover:bg-[#0d0d0d] font-sans uppercase tracking-widest"
          >
            Kembali Edit
          </button>
        </div>
      </form>

      {/* --- MODAL POP-UP BANK GAMBAR --- */}
      {isGaleriOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#181818] border-2 border-[#333333] shadow-[8px_8px_0px_#1e1e1e] w-full max-w-4xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b-2 border-[#333333] flex justify-between items-center bg-zinc-50">
              <h3 className="font-sans font-bold text-xl uppercase tracking-widest">
                Bank Gambar
              </h3>
              <button
                onClick={() => setIsGaleriOpen(false)}
                className="text-[#f4f4f0] font-bold hover:text-[#ff5555] bg-[#262626] px-3 py-1 rounded transition-colors uppercase text-sm tracking-widest"
              >
                ✕ Tutup
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-[#0d0d0d]">
              {isLoadingGaleri ? (
                <div className="flex justify-center items-center h-40">
                  <p className="text-center text-[#888888] font-mono font-bold animate-pulse uppercase tracking-widest">
                    Memuat koleksi gambar...
                  </p>
                </div>
              ) : galeri.length === 0 ? (
                <div className="flex justify-center items-center h-40">
                  <p className="text-center text-[#888888] font-sans">
                    Belum ada gambar di galeri.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {galeri.map((img) => (
                    <div
                      key={img.id}
                      onClick={() => pilihGambar(img.id, img.url)}
                      className="cursor-pointer group relative bg-[#181818] overflow-hidden border-2 border-[#333333] hover:border-[#ccff00] hover:shadow-[4px_4px_0px_rgba(204,255,0,1)] transition-all"
                    >
                      <img
                        src={img.url}
                        alt={img.altText || "Ilustrasi"}
                        loading="lazy"
                        className="w-full aspect-square object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-white text-[10px] p-2 font-mono truncate translate-y-full group-hover:translate-y-0 transition-transform">
                        {img.altText || "Tanpa Judul"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TulisContainer() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center font-serif text-sm italic text-[#aaaaaa]">
          Memuat editor...
        </div>
      }
    >
      <EditorForm />
    </Suspense>
  );
}
