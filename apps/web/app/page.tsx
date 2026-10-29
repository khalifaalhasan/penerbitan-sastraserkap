import { redirect } from "next/navigation";

/**
 * Route default "/" dialihkan ke "/login" secara server-side
 * agar halaman awal aplikasi langsung menampilkan halaman login Sastra Serkap.
 *
 * Komponen Landing Page publik tersimpan di @/components/landing/landing-page
 * jika suatu saat dibutuhkan kembali.
 */
export default function HomePage() {
  redirect("/login");
}
