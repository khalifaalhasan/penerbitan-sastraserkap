"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { submissionService } from "@/services/submission-service";
import type { SubmissionType } from "@/types";
import { ArrowLeft, AlertCircle } from "@repo/ui/icons";
import { NewSubmissionTypeSelector } from "../components/NewSubmissionTypeSelector";
import { NewSubmissionForm } from "../components/NewSubmissionForm";

export function NewSubmissionContainer() {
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
  const [penName, setPenName] = useState(currentUser?.penName || currentUser?.name || "");
  const [authorBio, setAuthorBio] = useState("Penulis sastra independen.");
  const [phone, setPhone] = useState("+62 812-3456-7890");

  useEffect(() => {
    if (currentUser) {
      setPenName(currentUser.penName || currentUser.name);
    }
  }, [currentUser]);

  // File Upload state terintegrasi POST /api/v1/files/upload
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: string;
    url?: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Validation & Submission errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  /**
   * Mengunggah berkas naskah manuskrip langsung ke Backend API / Storage
   * POST /api/v1/files/upload
   */
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Batas 20 MB sesuai docs/api-contract.md Bagian 13.2
    if (file.size > 20 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        file: "Ukuran berkas melebihi batas maksimal 20 MB.",
      }));
      return;
    }

    setIsUploading(true);
    setErrors((prev) => ({ ...prev, file: "" }));

    try {
      const uploadRes = await submissionService.uploadFile(file);
      setUploadedFile({
        name: uploadRes.fileName || file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        url: uploadRes.url,
      });
    } catch (err: any) {
      setErrors((prev) => ({
        ...prev,
        file: err.message || "Gagal mengunggah berkas ke server penyimpanan.",
      }));
    } finally {
      setIsUploading(false);
    }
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

  const handleSubmit = async (isDraft: boolean) => {
    if (!currentUser) return;
    setGeneralError(null);

    if (currentUser.role === "ADMIN") {
      setGeneralError(
        "Pengajuan naskah baru hanya dapat dilakukan oleh akun Penulis (USER) sesuai aturan akses sistem."
      );
      return;
    }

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
      // POST /api/v1/submissions
      const newSubmission = await submissionService.createSubmission({
        type,
        title: title.trim(),
        description: description.trim() || "(Draf tanpa sinopsis)",
        isDraft,
        ...(uploadedFile?.url
          ? {
              fileUrl: uploadedFile.url,
              fileName: uploadedFile.name,
            }
          : {}),
        authorBio: {
          penName: penName.trim() || currentUser.name,
          bio: authorBio.trim(),
          phone: phone.trim(),
        },
        ...(type === "SASTRA"
          ? {
              sastraDetail: {
                genre,
                pageCount: Number(pageCount) || 100,
                language,
              },
            }
          : {
              puisiDetail: {
                theme,
                stanzaCount: Number(stanzaCount) || 20,
                wordCount: Number(wordCount) || 500,
              },
            }),
      });

      router.push(`/dashboard/submissions/${newSubmission.id}`);
    } catch (err: any) {
      setGeneralError(err.message || "Gagal membuat submission naskah.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      {/* Header & Back link */}
      <div>
        <Link
          href="/dashboard/submissions"
          className="inline-flex items-center gap-1.5 text-xs text-[#888888] hover:text-[#ccff00] mb-2 font-mono transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Naskah
        </Link>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Pengajuan Naskah Baru
        </h1>

        {currentUser?.role === "ADMIN" && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xs border-2 border-amber-500/40 bg-[#1f1908] p-3 text-xs text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
            <p>
              <strong>Perhatian Editor:</strong> Anda sedang masuk sebagai Admin. Sesuai aturan akses sistem, hanya akun Penulis (USER) yang dapat mengajukan naskah baru.
            </p>
          </div>
        )}

        {generalError && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xs border-2 border-[#ff3333] bg-[#ff3333]/10 p-3 text-xs text-[#ff5555]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="font-semibold">{generalError}</p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <NewSubmissionTypeSelector type={type} onTypeChange={setType} />

        <NewSubmissionForm
          type={type}
          title={title}
          onTitleChange={setTitle}
          description={description}
          onDescriptionChange={setDescription}
          genre={genre}
          onGenreChange={setGenre}
          pageCount={pageCount}
          onPageCountChange={setPageCount}
          language={language}
          onLanguageChange={setLanguage}
          theme={theme}
          onThemeChange={setTheme}
          stanzaCount={stanzaCount}
          onStanzaCountChange={setStanzaCount}
          wordCount={wordCount}
          onWordCountChange={setWordCount}
          penName={penName}
          onPenNameChange={setPenName}
          authorBio={authorBio}
          onAuthorBioChange={setAuthorBio}
          phone={phone}
          onPhoneChange={setPhone}
          uploadedFile={uploadedFile}
          isUploading={isUploading}
          onFileUpload={handleFileUpload}
          onRemoveFile={() => setUploadedFile(null)}
          errors={errors}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
