import React from "react";
import type { SubmissionType } from "@/types";
import { UploadCloud, FileText, Save, Send } from "@repo/ui/icons";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Textarea } from "@repo/ui/textarea";
import { Button } from "@repo/ui/button";

interface NewSubmissionFormProps {
  type: SubmissionType;
  title: string;
  onTitleChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  genre: string;
  onGenreChange: (val: string) => void;
  pageCount: number;
  onPageCountChange: (val: number) => void;
  language: string;
  onLanguageChange: (val: string) => void;
  theme: string;
  onThemeChange: (val: string) => void;
  stanzaCount: number;
  onStanzaCountChange: (val: number) => void;
  wordCount: number;
  onWordCountChange: (val: number) => void;
  penName: string;
  onPenNameChange: (val: string) => void;
  authorBio: string;
  onAuthorBioChange: (val: string) => void;
  phone: string;
  onPhoneChange: (val: string) => void;
  uploadedFile: { name: string; size: string } | null;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
  isUploading: boolean;
  errors: { [key: string]: string };
  isSubmitting: boolean;
  onSubmit: (isDraft: boolean) => void;
}

export function NewSubmissionForm({
  type,
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  genre,
  onGenreChange,
  pageCount,
  onPageCountChange,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  stanzaCount,
  onStanzaCountChange,
  wordCount,
  onWordCountChange,
  penName,
  onPenNameChange,
  authorBio,
  onAuthorBioChange,
  phone,
  onPhoneChange,
  uploadedFile,
  onFileUpload,
  onRemoveFile,
  isUploading,
  errors,
  isSubmitting,
  onSubmit,
}: NewSubmissionFormProps) {
  return (
    <div className="space-y-6">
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
              onChange={(e) => onTitleChange(e.target.value)}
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
              onChange={(e) => onDescriptionChange(e.target.value)}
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
                  onChange={(e) => onGenreChange(e.target.value)}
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
                  onChange={(e) => onPageCountChange(Number(e.target.value))}
                  className="bg-[#181818] border-2 border-[#333333] text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#aaaaaa]">
                  Bahasa Pengantar
                </label>
                <Input
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value)}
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
                  onChange={(e) => onThemeChange(e.target.value)}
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
                  onChange={(e) => onStanzaCountChange(Number(e.target.value))}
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
                  onChange={(e) => onWordCountChange(Number(e.target.value))}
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
                onChange={(e) => onPenNameChange(e.target.value)}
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
                onChange={(e) => onPhoneChange(e.target.value)}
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
              onChange={(e) => onAuthorBioChange(e.target.value)}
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
                onClick={onRemoveFile}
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
                onChange={onFileUpload}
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
          onClick={() => onSubmit(true)}
          disabled={isSubmitting}
          className="w-full sm:w-auto gap-2 border-2 border-[#333333] bg-[#161616] hover:bg-[#222222] hover:border-white font-mono uppercase tracking-wider text-xs font-bold text-white"
        >
          <Save className="h-4 w-4" />
          Simpan sebagai Draf
        </Button>

        <Button
          type="button"
          onClick={() => onSubmit(false)}
          disabled={isSubmitting}
          className="w-full sm:w-auto gap-2 bg-[#ccff00] text-[#0a0a0a] hover:bg-[#b8e600] font-mono uppercase tracking-wider text-xs font-black shadow-[3px_3px_0px_#ffffff]"
        >
          <Send className="h-4 w-4" />
          Kirim Pengajuan ke Redaksi
        </Button>
      </div>
    </div>
  );
}
