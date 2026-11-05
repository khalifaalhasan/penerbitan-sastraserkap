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

  // Mock File Upload state
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Data Dummy: Simulasi upload berkas ke client state dengan delay buatan
  // Disini: Hubungkan fungsi ini dengan endpoint POST /files/upload (multipart/form-data) sesuai docs/api-contract.md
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
    if (!currentUser) return;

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
      // Disini: Hubungkan form submission dengan endpoint POST /submissions (Sastra/Puisi) sesuai docs/api-contract.md
      // Data Dummy: Menyimpan naskah baru ke local storage simulasi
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
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Back link */}
      <div>
        <Link
          href="/dashboard/submissions"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#888888] hover:text-[#ccff00] transition-colors mb-3"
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
              <strong>Perhatian Editor:</strong> Anda sedang dalam persona Admin. Naskah yang Anda ajukan di halaman ini akan tercatat sebagai naskah atas nama editor dan masuk ke antrean kurasi umum.
            </p>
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
          onFileUpload={handleSimulateUpload}
          onRemoveFile={() => setUploadedFile(null)}
          isUploading={isUploading}
          errors={errors}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
