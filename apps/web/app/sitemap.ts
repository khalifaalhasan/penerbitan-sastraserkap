import type { MetadataRoute } from "next";
import { API_URL } from "@/lib/server-api";

const baseUrl = "https://sastraserkap.id";

type KaryaItem = {
  slug: string;
  rubrik: string;
  updatedAt?: string;
  tanggalTerbit?: string | null;
};

type EdisiItem = { slug?: string | null };
type PenuturItem = { slug?: string | null; id: string };

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "",
    "/daftar-edisi",
    "/syair",
    "/tuturan-panjang",
    "/tutur-pandang",
    "/dari-redaksi",
    "/tentang-redaksi",
    "/kirim-tulisan",
    "/buku",
    "/penutur",
    "/katalog",
    "/profil-penerbit",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const [karyaResult, edisiResult, penuturResult] = await Promise.all([
    getJson<{ data: KaryaItem[] }>("/api/v1/content/karya?limit=100"),
    getJson<{ data: EdisiItem[] }>("/api/v1/content/edisi?limit=100"),
    getJson<{ data: PenuturItem[] }>("/api/v1/content/penutur"),
  ]);

  const karyaUrls = (karyaResult?.data ?? []).map((karya) => {
    const rubrikPath = karya.rubrik.toLowerCase().replace(/_/g, "-");
    return {
      url: `${baseUrl}/${rubrikPath}/${karya.slug}`,
      lastModified: new Date(karya.updatedAt ?? karya.tanggalTerbit ?? Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    };
  });

  const edisiUrls = (edisiResult?.data ?? [])
    .filter((edisi): edisi is EdisiItem & { slug: string } => Boolean(edisi.slug))
    .map((edisi) => ({
      url: `${baseUrl}/daftar-edisi/${edisi.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

  const penuturUrls = (penuturResult?.data ?? []).map((penutur) => ({
    url: `${baseUrl}/penutur/${penutur.slug || penutur.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...edisiUrls, ...penuturUrls, ...karyaUrls];
}
