import { Suspense } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-[13px] text-muted">Chargement…</div>}>
      {children}
    </Suspense>
  );
}
