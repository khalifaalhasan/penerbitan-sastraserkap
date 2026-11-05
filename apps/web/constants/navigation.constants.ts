import {
  LayoutDashboard,
  Files,
  BookMarked,
  Plus,
  User,
} from "@repo/ui/icons";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact: boolean;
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
    title: "Pengaturan Profil",
    href: "/dashboard/profile",
    icon: User,
    exact: true,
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
    title: "Pengaturan Profil",
    href: "/dashboard/profile",
    icon: User,
    exact: true,
  },
];
