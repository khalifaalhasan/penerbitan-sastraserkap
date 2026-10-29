import Link from "next/link"
import { redirect } from "next/navigation"

import { LogoutButton } from "@/components/auth/LogoutButton"
import { getSession } from "@/lib/session"

export default async function AkunLayout({
  children
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-bg-dark text-[#f4f4f0]">
      <header className="border-b-2 border-[#333] bg-bg-panel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <Link href="/" className="font-serif text-xl font-black italic text-c-lime">
            sastra serkap.
          </Link>
          <nav className="flex flex-1 flex-wrap items-center gap-3 font-mono text-sm">
            <Link className="hover:text-c-lime" href="/akun">Dashboard</Link>
            <Link className="hover:text-c-lime" href="/akun/naskah">Naskah Saya</Link>
            <Link className="hover:text-c-lime" href="/notifikasi">Notifikasi</Link>
            <Link className="hover:text-c-lime" href="/katalog">Katalog</Link>
          </nav>
          <span className="text-sm text-[#aaa]">{session.user?.name}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  )
}
