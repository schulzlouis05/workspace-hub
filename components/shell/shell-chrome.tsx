"use client";

import { ReactNode, Suspense } from "react";
import { usePathname } from "next/navigation";

import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { ToastStack } from "@/components/ui/toast-stack";
import { cn } from "@/lib/utils";

export function ShellChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLaunchPage = pathname === "/launch";

  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      <Suspense fallback={<aside className="hidden h-screen w-[300px] shrink-0 border-r border-slate-200 bg-white xl:flex" />}>
        <Sidebar />
      </Suspense>
      <div className="flex min-h-0 flex-1 flex-col">
        {isLaunchPage ? null : <Topbar />}
        <main
          className={cn(
            "min-h-0 flex-1",
            isLaunchPage
              ? "overflow-hidden"
              : "overflow-y-auto px-4 pb-6 pt-4 lg:px-6",
          )}
        >
          {children}
        </main>
      </div>
      <ToastStack />
    </div>
  );
}
