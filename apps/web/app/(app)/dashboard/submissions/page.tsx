import { Suspense } from "react";
import { SubmissionsListContainer } from "@/features/submissions/containers/SubmissionsListContainer";

export default function SubmissionsListPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-muted-foreground">
          Memuat daftar naskah...
        </div>
      }
    >
      <SubmissionsListContainer />
    </Suspense>
  );
}
