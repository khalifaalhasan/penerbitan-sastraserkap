import { redirect } from "next/navigation"

import AdminNav from "@/components/admin/AdminNav"
import { LogoutButton } from "@/components/auth/LogoutButton"
import { getSession } from "@/lib/session"

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (session?.user?.role !== "ADMIN") {
    redirect("/login")
  }

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden w-full bg-bg-dark">
      <AdminNav logoutButton={<LogoutButton />} />

      <div className="flex-grow lg:ml-[260px] w-full lg:w-[calc(100%-260px)] flex flex-col">
        <main className="p-5 lg:p-[40px]">{children}</main>
      </div>
    </div>
  )
}
