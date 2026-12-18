"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@repo/ui/button";
import { AlertCircle, ArrowLeft } from "@repo/ui/icons";

import { editBuku, simpanBuku, type AdminBuku } from "../actions/buku";

const INPUT =
  "w-full border-2 border-[#333333] bg-[#181818] px-3.5 py-2.5 text-sm text-[#f4f4f0] outline-none transition-colors placeholder:text-[#888888] focus:border-[#ccff00]";
const LABEL =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-[#888888]";

type Nama = Exclude<keyof AdminBuku, "id" | "status" | "sampulUrl">;

function Isian({
  name,
  label,
  buku,
  ...props
}: {
  name: Nama;
  label: string;
  buku?: AdminBuku;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  return (
    <div>
      <label htmlFor={name} className={LABEL}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={buku?.[name] ?? ""}
        className={INPUT}
        {...props}
      />
    </div>
  );
}

function Bagian({
  judul,
  children,
}: {
  judul: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-2 border-[#2b2b2b] p-5">
      <legend className="px-2 font-serif text-lg font-bold italic text-white">
        {judul}
      </legend>
      {children}
    </fieldset>
  );
}

export function BukuForm({ buku }: { buku?: AdminBuku }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setErrorMessage(null);

    startTransition(async () => {
      try {
        const result = buku
          ? await editBuku(buku.id, formData)
          : await simpanBuku(formData);

        if (result.success) {
          router.push("/dashboard/konten/buku");
        } else {
          setErrorMessage(result.message ?? "Gagal menyimpan buku.");
        }
      } catch {
        setErrorMessage("Server tidak merespons. Isian masih ada, coba lagi.");
      }
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 font-sans">
      <div className="border-b-2 border-[#262626] pb-4">
        <Link
          href="/dashboard/konten/buku"
          className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#888888] hover:text-[#ccff00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke daftar buku
        </Link>
        <h1 className="font-serif text-3xl font-black italic tracking-tight text-white sm:text-4xl">
          {buku ? "Edit Data Buku." : "Tambah Buku Baru."}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 border-2 border-[#2b2b2b] bg-[#111111] p-5 shadow-[4px_4px_0px_#1c1c1c] sm:p-8"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Isian name="judul" label="Judul Buku *" buku={buku} required />
          <Isian name="penulis" label="Nama Penulis *" buku={buku} required />
        </div>

        <Isian
          name="slug"
          label="Slug URL (Opsional)"
          buku={buku}
          placeholder="Kosongkan agar otomatis dari judul"
        />

        <div>
          <label htmlFor="sinopsis" className={LABEL}>
            Sinopsis Singkat
          </label>
          <textarea
            id="sinopsis"
            name="sinopsis"
            rows={5}
            defaultValue={buku?.sinopsis ?? ""}
            className={INPUT}
          />
        </div>

        <div className="flex flex-col items-start gap-5 sm:flex-row">
          {buku?.sampulUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={buku.sampulUrl}
              alt={`Sampul ${buku.judul}`}
              className="h-[140px] w-[100px] shrink-0 border-2 border-[#333333] object-cover"
            />
          )}
          <div className="w-full">
            <input
              type="hidden"
              name="sampulUrlLama"
              value={buku?.sampulUrl ?? ""}
            />
            <label htmlFor="sampulFile" className={LABEL}>
              {buku ? "Ganti Sampul (Opsional)" : "Gambar Sampul *"}
            </label>
            <input
              id="sampulFile"
              type="file"
              name="sampulFile"
              accept="image/png,image/jpeg,image/webp"
              required={!buku}
              className={`${INPUT} cursor-pointer file:mr-4 file:cursor-pointer file:border-0 file:bg-[#ccff00] file:px-3 file:py-1.5 file:text-xs file:font-bold file:uppercase file:text-[#0a0a0a]`}
            />
            <p className="mt-2 text-xs text-[#888888]">
              JPG, PNG, atau WEBP, maksimal 20 MB.
              {buku && " Biarkan kosong jika sampul tidak berubah."}
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Isian name="isbn" label="ISBN" buku={buku} />
          <Isian
            name="tahunTerbit"
            label="Tahun Terbit"
            buku={buku}
            placeholder="Cth: 2026"
          />
          <div>
            <label htmlFor="status" className={LABEL}>
              Status Buku
            </label>
            <select
              id="status"
              name="status"
              defaultValue={buku?.status ?? "Telah Terbit"}
              className={`${INPUT} cursor-pointer`}
            >
              <option value="Telah Terbit">Telah Terbit</option>
              <option value="Pra-pesan">Pra-pesan (Pre-Order)</option>
              <option value="Segera Terbit">Segera Terbit</option>
            </select>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Bagian judul="Soft Cover">
            <div className="space-y-4">
              <Isian
                name="hargaAsliSoftCover"
                label="Harga Coret (Opsional)"
                buku={buku}
                type="number"
                min={0}
                placeholder="Cth: 85000"
              />
              <Isian
                name="hargaSoftCover"
                label="Harga Jual Akhir"
                buku={buku}
                type="number"
                min={0}
                placeholder="Cth: 75000"
              />
            </div>
          </Bagian>
          <Bagian judul="Hard Cover">
            <div className="space-y-4">
              <Isian
                name="hargaAsliHardCover"
                label="Harga Coret (Opsional)"
                buku={buku}
                type="number"
                min={0}
                placeholder="Cth: 120000"
              />
              <Isian
                name="hargaHardCover"
                label="Harga Jual Akhir"
                buku={buku}
                type="number"
                min={0}
                placeholder="Cth: 99000"
              />
            </div>
          </Bagian>
        </div>

        <Bagian judul="Tautan Pembelian">
          <div className="grid gap-4 md:grid-cols-2">
            <Isian name="linkWhatsapp" label="WhatsApp" buku={buku} type="url" />
            <Isian name="linkShopee" label="Shopee" buku={buku} type="url" />
            <Isian name="linkTokopedia" label="Tokopedia" buku={buku} type="url" />
            <Isian name="linkTiktok" label="TikTok Shop" buku={buku} type="url" />
          </div>
        </Bagian>

        {errorMessage && (
          <p
            role="alert"
            className="flex items-start gap-3 border-2 border-[#ff3333] bg-[#ff3333]/10 p-3.5 text-xs text-[#ff5555]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isPending}>
            {isPending
              ? "Menyimpan..."
              : buku
                ? "Simpan Perubahan"
                : "Simpan & Terbitkan Buku"}
          </Button>
        </div>
      </form>
    </div>
  );
}
