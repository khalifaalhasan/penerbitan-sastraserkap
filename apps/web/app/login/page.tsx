import { Suspense } from "react";
import { LoginContainer } from "@/features/auth/containers/LoginContainer";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white">
          <div className="text-center space-y-4">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#ccff00] border-r-transparent" />
            <p className="font-serif italic text-sm text-[#aaaaaa]">Memuat...</p>
          </div>
        </div>
      }
    >
      <LoginContainer />
    </Suspense>
  );
}
