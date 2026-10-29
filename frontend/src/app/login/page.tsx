"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { signInEmail } from "@/lib/auth-client"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const user = await signInEmail(email, password)
      router.replace(user.role === "ADMIN" ? "/admin" : "/akun")
      router.refresh()
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Email atau sandi salah."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex items-center justify-center min-h-screen p-4 bg-[#0a0a0a]">
      <div className="w-full max-w-md border-2 border-[#333] p-8 bg-[#111] shadow-[10px_10px_0px_rgba(255,255,255,0.05)]">
        <div className="text-center mb-8">
          <h1 className="font-serif italic text-4xl font-black text-white tracking-tight">
            sastra serkap.
          </h1>
          <p className="text-[#888] uppercase tracking-widest text-sm mt-2 font-sans font-bold">
            Dapur Redaksi
          </p>
        </div>

        {error && (
          <div className="bg-[#ff3333] text-white border-2 border-[#333] p-3 mb-6 font-sans text-sm font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs uppercase font-bold text-[#888] mb-2 font-sans">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full border-2 border-[#333] bg-[#1a1a1a] p-4 text-white font-sans focus:border-[#ccff00] focus:outline-none transition-colors"
              placeholder="nama@email.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-[#888] mb-2 font-sans">
              Sandi
            </label>
            <input
              type="password"
              name="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full border-2 border-[#333] bg-[#1a1a1a] p-4 text-white font-sans focus:border-[#ccff00] focus:outline-none transition-colors"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#ccff00] text-[#0a0a0a] font-sans font-black uppercase py-4 text-center text-lg shadow-[4px_4px_0px_#fff] hover:shadow-[6px_6px_0px_#fff] hover:-translate-y-0.5 hover:-translate-x-0.5 transition-all disabled:opacity-60"
          >
            {loading ? "Memeriksa..." : "Masuk ke Dapur"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-xs text-[#666] hover:text-white uppercase tracking-widest transition-colors font-sans"
          >
            ← Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    </main>
  )
}
