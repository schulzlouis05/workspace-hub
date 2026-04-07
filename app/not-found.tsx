import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="mb-3 text-sm text-slate-500">Workspace Hub</p>
        <h1 className="mb-3 text-3xl font-semibold text-slate-900">
          Seite nicht gefunden
        </h1>
        <p className="mb-8 text-sm text-slate-600">
          Dieser Bereich ist aktuell nicht vorhanden.
        </p>
        <Button asChild>
          <Link href="/">Zur Workspace-Auswahl</Link>
        </Button>
      </div>
    </main>
  );
}
