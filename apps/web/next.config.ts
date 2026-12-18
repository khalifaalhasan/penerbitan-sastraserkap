import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true
  },
  eslint: {
    ignoreDuringBuilds: true
  },
  transpilePackages: ["@repo/ui"],
  images: {
    // Gambar disajikan langsung dari storage, tanpa kuota optimasi hosting.
    unoptimized: true
  },
  experimental: {
    serverActions: {
      // Batas API 20 MB, ditambah ruang untuk field multipart lainnya.
      bodySizeLimit: "21mb"
    }
  },
  // URL frontend lama yang sudah dilebur ke dashboard.
  async redirects() {
    const pindah: Array<[string, string]> = [
      ["/admin", "/dashboard"],
      ["/admin/naskah", "/dashboard/submissions"],
      ["/admin/naskah/:id", "/dashboard/submissions/:id"],
      ["/admin/katalog", "/dashboard/katalog"],
      ["/admin/notifikasi", "/dashboard/notifikasi"],
      ["/admin/surel", "/dashboard/notifikasi"],
      ["/admin/tambahtulisan", "/dashboard/konten/tulis"],
      ["/admin/pengaturan", "/dashboard/konten/redaksi"],
      ["/admin/:path*", "/dashboard/konten/:path*"],
      ["/akun", "/dashboard"],
      ["/akun/naskah", "/dashboard/submissions"],
      ["/akun/naskah/baru", "/dashboard/submissions/new"],
      ["/akun/naskah/:id", "/dashboard/submissions/:id"],
      ["/notifikasi", "/dashboard/notifikasi"]
    ]
    return pindah.map(([source, destination]) => ({
      source,
      destination,
      permanent: false
    }))
  }
}

export default nextConfig
