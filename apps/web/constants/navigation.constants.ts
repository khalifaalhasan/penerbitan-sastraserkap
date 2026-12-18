import {
  LayoutDashboard,
  Files,
  BookMarked,
  Plus,
  User,
  Users,
  Bell,
  Calendar,
  FileText,
  Feather,
  Image,
  Library,
  Newspaper,
} from "@repo/ui/icons";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact: boolean;
  section?: string;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    title: "Ringkasan Editorial",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Semua Naskah Masuk",
    href: "/dashboard/submissions",
    icon: Files,
    exact: false,
  },
  {
    title: "Katalog Terbit Publik",
    href: "/dashboard/katalog",
    icon: BookMarked,
    exact: false,
  },
  {
    title: "Notifikasi",
    href: "/dashboard/notifikasi",
    icon: Bell,
    exact: true,
  },
  {
    title: "Karya",
    href: "/dashboard/konten",
    icon: FileText,
    exact: true,
    section: "Konten Situs",
  },
  {
    title: "Kurasi Draf",
    href: "/dashboard/konten/kurasi",
    icon: Feather,
    exact: true,
  },
  {
    title: "Penutur",
    href: "/dashboard/konten/penutur",
    icon: Users,
    exact: true,
  },
  {
    title: "Edisi",
    href: "/dashboard/konten/edisi",
    icon: Calendar,
    exact: true,
  },
  {
    title: "Bank Gambar",
    href: "/dashboard/konten/galeri",
    icon: Image,
    exact: true,
  },
  {
    title: "Buku",
    href: "/dashboard/konten/buku",
    icon: Library,
    exact: false,
  },
  {
    title: "Dari Redaksi",
    href: "/dashboard/konten/redaksi",
    icon: Newspaper,
    exact: true,
  },
  {
    title: "Pengaturan Profil",
    href: "/dashboard/profile",
    icon: User,
    exact: true,
    section: "Akun",
  },
];

export const WRITER_NAV_ITEMS: NavItem[] = [
  {
    title: "Beranda Penulis",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Naskah Saya",
    href: "/dashboard/submissions",
    icon: Files,
    exact: false,
  },
  {
    title: "Ajukan Naskah Baru",
    href: "/dashboard/submissions/new",
    icon: Plus,
    exact: true,
  },
  {
    title: "Katalog Terbit Publik",
    href: "/dashboard/katalog",
    icon: BookMarked,
    exact: false,
  },
  {
    title: "Notifikasi",
    href: "/dashboard/notifikasi",
    icon: Bell,
    exact: true,
  },
  {
    title: "Pengaturan Profil",
    href: "/dashboard/profile",
    icon: User,
    exact: true,
  },
];
