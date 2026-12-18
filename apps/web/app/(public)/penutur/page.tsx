import { Metadata } from "next";
import { getSemuaPenutur } from "@/features/public/actions/public";
import PenuturClient from "./PenuturClient";

// 1. OTOMATISASI SEO: Mesin pencari akan membaca ini sebelum halaman terbuka
export const metadata: Metadata = {
  title: "Jaring Penutur | Sastra Serkap",
  description:
    "Jelajahi daftar lengkap para penutur, penulis, dan perangkai kata yang menghidupkan teks di Sastra Serkap.",
  openGraph: {
    title: "Jaring Penutur | Sastra Serkap",
    description: "Jelajahi daftar lengkap para penutur di Sastra Serkap.",
  },
};

// 2. SERVER COMPONENT: Eksekusi data di belakang layar (Sangat Cepat!)
export default async function PenuturPage() {
  const result = await getSemuaPenutur();
  let initialAuthors =
    result?.success && result.data
      ? result.data.map((penutur) => ({
          ...penutur,
          slug: penutur.slug ?? null,
        }))
      : [];

  // 3. JUBAH GAIB: Menyaring akun sistem agar tidak dirender ke publik
  initialAuthors = initialAuthors.filter(
    (penutur) => penutur.nama !== "Arsip Sastra Serkap",
  );

  // 4. MELEMPAR DATA MATANG KE KANVAS JARING
  return <PenuturClient initialAuthors={initialAuthors} />;
}
