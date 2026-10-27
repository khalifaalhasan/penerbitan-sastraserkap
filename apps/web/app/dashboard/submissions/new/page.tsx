"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../../contexts/auth-context";
import { submissionService } from "../../../../services/submission-service";
import type { SubmissionType } from "../../../../types";
import {
  ArrowLeft,
  BookOpen,
  Feather,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
} from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Textarea } from "@repo/ui/textarea";

export default function NewSubmissionPage() {
  const router = useRouter();
  const { currentUser } = useAuth();

  const [type, setType] = useState<SubmissionType>("SASTRA");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Sastra specific fields
  const [genre, setGenre] = useState("Novel");
  const [pageCount, setPageCount] = useState<number>(150);
  const [language, setLanguage] = useState("Indonesia");

  // Puisi specific fields
  const [theme, setTheme] = useState("Alam & Lingkungan");
  const [stanzaCount, setStanzaCount] = useState<number>(35);
  const [wordCount, setWordCount] = useState<number>(1200);

  // Author Bio fields
  const [penName, setPenName] = useState(currentUser.penName || currentUser.name);
  const [authorBio, setAuthorBio] = useState("Penulis sastra independen.");
  const [phone, setPhone] = useState("+62 812-3456-7890");

  React.useEffect(() => {
    setPenName(currentUser.penName || currentUser.name);
  }, [currentUser]);

  // Mock File Upload state
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setTimeout(() => {
      setUploadedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
      setIsUploading(false);
      setErrors((prev) => ({ ...prev, file: "" }));
    }, 600);
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!title.trim()) newErrors.title = "Judul naskah wajib diisi.";
    if (!description.trim() || description.length < 20) {
      newErrors.description = "Sinopsis/deskripsi minimal 20 karakter.";
    }
    if (!uploadedFile) {
      newErrors.file = "Unggah berkas naskah manuskrip terlebih dahulu.";
    }
    if (!penName.trim()) newErrors.penName = "Nama pena wajib diisi.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (isDraft: boolean) => {
    // If not draft, validate strictly
    if (!isDraft && !validate()) {
      return;
    }

    if (isDraft && !title.trim()) {
      setErrors({ title: "Judul minimal harus ada untuk menyimpan draf." });
      return;
    }

    setIsSubmitting(true);
    try {
      const newSubmission = submissionService.createSubmission({
        userId: currentUser.id,
        authorName: currentUser.name,
        authorEmail: currentUser.email,
        authorBio: {
          penName: penName.trim() || currentUser.name,
          bio: authorBio.trim(),
          phone: phone.trim(),
        },
        type,
        title: title.trim(),
        description: description.trim() || "(Draf tanpa sinopsis)",
        isDraft,
        sastraDetail:
          type === "SASTRA"
            ? {
                genre,
                pageCount: Number(pageCount) || 100,
                language,
                isbn: null,
              }
            : null,
        puisiDetail:
          type === "PUISI"
            ? {
                theme,
                stanzaCount: Number(stanzaCount) || 20,
                wordCount: Number(wordCount) || 500,
              }
            : null,
        fileName: uploadedFile?.name,
      });

      router.push(`/dashboard/submissions/${newSubmission.id}`);
    } catch (err: any) {
      alert(err.message || "Gagal membuat submission.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b-2 border-[#262626] pb-4">
        <Link
          href="/dashboard/submissions"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#888888] hover:text-[#ccff00] transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Batal & Kembali ke Daftar
        </Link>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Pengajuan Naskah Baru
        </h1>
        <p className="mt-1 text-sm text-[#888888]">
          Kirimkan manuskrip karya sastra atau kumpulan puisi Anda untuk diseleksi oleh dewan redaksi Penerbitan Sastra Serkap.
        </p>

        {currentUser.role === "ADMIN" && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xs border-2 border-amber-500/40 bg-[#1f1908] p-3 text-xs text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <span className="font-mono font-bold uppercase tracking-wider">Catatan Role:</span> Anda saat ini aktif dengan persona <strong>Admin ({currentUser.name})</strong>. Menurut PRD dan kontrak API (<code>POST /submissions</code>), pengajuan naskah merupakan hak akses <strong>Penulis (USER)</strong>. Anda dapat beralih ke akun Penulis menggunakan role switcher di navbar untuk pengujian alur submission yang autentik.
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* 1. Pilih Tipe Karya */}
        <Card className="border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.6)]">
          <CardHeader className="pb-3 border-b border-[#222222]">
            <CardTitle className="font-serif text-lg font-bold text-white tracking-wide">
              1. Pilih Bentuk Karya
            </CardTitle>
            <CardDescription className="text-xs text-[#888888]">
              Tentukan jenis karya sastra yang ingin Anda ajukan.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setType("SASTRA")}
                className={`flex items-start gap-4 rounded-xs border-2 p-4 text-left transition-all ${
                  type === "SASTRA"
                    ? "border-[#ccff00] bg-[#161616] shadow-[4px_4px_0px_#ccff00]"
                    : "border-[#2b2b2b] bg-[#0f0f0f] hover:border-[#444444]"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xs font-bold ${
                    type === "SASTRA"
                      ? "bg-[#ccff00] text-[#0a0a0a]"
                      : "bg-[#222222] text-[#888888]"
                  }`}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className={`font-mono text-sm font-bold uppercase tracking-wider ${
                    type === "SASTRA" ? "text-white" : "text-[#cccccc]"
                  }`}>
                    Prosa / Sastra
                  </p>
                  <p className="mt-1 text-xs text-[#888888] leading-relaxed">
                    Untuk novel, roman sejarah, antologi cerita pendek, dan novelet.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setType("PUISI")}
                className={`flex items-start gap-4 rounded-xs border-2 p-4 text-left transition-all ${
                  type === "PUISI"
                    ? "border-[#ccff00] bg-[#161616] shadow-[4px_4px_0px_#ccff00]"
                    : "border-[#2b2b2b] bg-[#0f0f0f] hover:border-[#444444]"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xs font-bold ${
                    type === "PUISI"
                      ? "bg-[#ccff00] text-[#0a0a0a]"
                      : "bg-[#222222] text-[#888888]"
                  }`}
                >
                  <Feather className="h-5 w-5" />
                </div>
                <div>
                  <p className={`font-mono text-sm font-bold uppercase tracking-wider ${
                    type === "PUISI" ? "text-white" : "text-[#cccccc]"
                  }`}>
                    Kumpulan Puisi
                  </p>
                  <p className="mt-1 text-xs text-[#888888] leading-relaxed">
                    Untuk antologi puisi tunggal atau himpunan bait sajak tematik.
                  </p>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* 2. Informasi Utama Karya */}
        <Card className="border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.6)]">
          <CardHeader className="pb-3 border-b border-[#222222]">
            <CardTitle className="font-serif text-lg font-bold text-white tracking-wide">
              2. Informasi & Sinopsis Karya
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="space-y-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                Judul Karya <span className="text-[#ff5555]">*</span>
              </label>
              <Input
                placeholder="Contoh: Lembayung di Batas Siak"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrors((prev) => ({ ...prev, title: "" }));
                }}
                className="bg-[#181818] border-2 border-[#333333] text-white"
              />
              {errors.title && (
                <p className="text-xs text-[#ff5555] font-mono">{errors.title}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                Sinopsis & Deskripsi Singkat <span className="text-[#ff5555]">*</span>
              </label>
              <Textarea
                rows={5}
                placeholder="Ceritakan latar belakang, premis cerita, kebaruan gagasan, atau pesan filosofis karya..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setErrors((prev) => ({ ...prev, description: "" }));
                }}
                className="bg-[#181818] border-2 border-[#333333] text-white"
              />
              {errors.description && (
                <p className="text-xs text-[#ff5555] font-mono">{errors.description}</p>
              )}
            </div>

            {/* Spesifik Tipe: Sastra vs Puisi */}
            {type === "SASTRA" ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                    Genre Sastra
                  </label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="h-10 w-full rounded-xs border-2 border-[#333333] bg-[#181818] px-3 py-1 text-sm text-white focus:border-[#ccff00] focus:outline-none"
                  >
                    <option value="Novel">Novel</option>
                    <option value="Roman Sejarah">Roman Sejarah</option>
                    <option value="Antologi Cerpen">Antologi Cerpen</option>
                    <option value="Fiksi Realisme Magis">Fiksi Realisme Magis</option>
                    <option value="Sastra Anak & Remaja">Sastra Remaja</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                    Estimasi Halaman
                  </label>
                  <Input
                    type="number"
                    min={20}
                    max={1000}
                    value={pageCount}
                    onChange={(e) => setPageCount(Number(e.target.value))}
                    className="bg-[#181818] border-2 border-[#333333] text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                    Bahasa Pengantar
                  </label>
                  <Input
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-[#181818] border-2 border-[#333333] text-white"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                    Tema Puisi
                  </label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="h-10 w-full rounded-xs border-2 border-[#333333] bg-[#181818] px-3 py-1 text-sm text-white focus:border-[#ccff00] focus:outline-none"
                  >
                    <option value="Alam & Lingkungan">Alam & Lingkungan</option>
                    <option value="Sufistik & Renungan">Sufistik & Renungan</option>
                    <option value="Romansa & Kehilangan">Romansa & Kehilangan</option>
                    <option value="Sosial & Kritik Budaya">Sosial & Kritik Budaya</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                    Jumlah Bait (Stanza)
                  </label>
                  <Input
                    type="number"
                    min={5}
                    value={stanzaCount}
                    onChange={(e) => setStanzaCount(Number(e.target.value))}
                    className="bg-[#181818] border-2 border-[#333333] text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                    Estimasi Jumlah Kata
                  </label>
                  <Input
                    type="number"
                    min={100}
                    value={wordCount}
                    onChange={(e) => setWordCount(Number(e.target.value))}
                    className="bg-[#181818] border-2 border-[#333333] text-white"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 3. Profil Kepengarangan */}
        <Card className="border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.6)]">
          <CardHeader className="pb-3 border-b border-[#222222]">
            <CardTitle className="font-serif text-lg font-bold text-white tracking-wide">
              3. Profil & Hak Cipta Kepengarangan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                  Nama Pena / Tercetak di Buku <span className="text-[#ff5555]">*</span>
                </label>
                <Input
                  value={penName}
                  onChange={(e) => setPenName(e.target.value)}
                  placeholder="Contoh: K. Al-Hasan"
                  className="bg-[#181818] border-2 border-[#333333] text-white"
                />
                {errors.penName && (
                  <p className="text-xs text-[#ff5555] font-mono">{errors.penName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                  Nomor WhatsApp / Kontak Redaksi
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 8xx-xxxx-xxxx"
                  className="bg-[#181818] border-2 border-[#333333] text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                Biografi Singkat Penulis
              </label>
              <Input
                value={authorBio}
                onChange={(e) => setAuthorBio(e.target.value)}
                placeholder="Contoh: Penulis fiksi dan esais berdomisili di Pekanbaru."
                className="bg-[#181818] border-2 border-[#333333] text-white"
              />
            </div>
          </CardContent>
        </Card>

        {/* 4. Berkas Manuskrip (Mock Upload) */}
        <Card className="border-2 border-[#2b2b2b] bg-[#121212] shadow-[4px_4px_0px_rgba(0,0,0,0.6)]">
          <CardHeader className="pb-3 border-b border-[#222222]">
            <CardTitle className="font-serif text-lg font-bold text-white tracking-wide">
              4. Berkas Naskah Manuskrip
            </CardTitle>
            <CardDescription className="text-xs text-[#888888]">
              Format yang didukung: PDF atau DOCX (Maksimal 20 MB).
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {uploadedFile ? (
              <div className="flex items-center justify-between rounded-xs border-2 border-[#ccff00] bg-[#141d14] p-4 shadow-[3px_3px_0px_#ccff00]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xs bg-[#ccff00] text-[#0a0a0a] font-bold">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-bold text-white">
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs text-[#888888] font-mono mt-0.5">
                      Ukuran: {uploadedFile.size} • Berkas terverifikasi siap diajukan
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUploadedFile(null)}
                  className="text-xs font-mono uppercase tracking-wider"
                >
                  Ganti Berkas
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-xs border-2 border-dashed border-[#333333] bg-[#141414] p-8 text-center cursor-pointer hover:border-[#ccff00] hover:bg-[#181818] transition-colors">
                <UploadCloud className="h-10 w-10 text-[#666666]" />
                <p className="mt-3 text-sm font-bold uppercase font-mono tracking-wider text-white">
                  {isUploading ? "Mengunggah berkas..." : "Klik untuk memilih berkas naskah"}
                </p>
                <p className="mt-1 text-xs text-[#888888] font-mono">
                  PDF atau DOCX hingga 20 MB
                </p>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  className="hidden"
                  onChange={handleSimulateUpload}
                  disabled={isUploading}
                />
              </label>
            )}

            {errors.file && (
              <p className="text-xs text-[#ff5555] font-mono mt-2">{errors.file}</p>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleSubmit(true)}
            disabled={isSubmitting}
            className="w-full sm:w-auto gap-2 border-2 border-[#333333] bg-[#161616] hover:bg-[#222222] hover:border-white font-mono uppercase tracking-wider text-xs font-bold text-white"
          >
            <Save className="h-4 w-4" />
            Simpan sebagai Draf
          </Button>

          <Button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={isSubmitting}
            className="w-full sm:w-auto gap-2 bg-[#ccff00] text-[#0a0a0a] hover:bg-[#b8e600] font-mono uppercase tracking-wider text-xs font-black shadow-[3px_3px_0px_#ffffff]"
          >
            <Send className="h-4 w-4" />
            Kirim Pengajuan ke Redaksi
          </Button>
        </div>
      </div>
    </div>
  );
}
