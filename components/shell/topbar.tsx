"use client";

import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";

import { useWorkspaceHub } from "@/providers/workspace-hub-provider";

export function Topbar() {
  const pathname = usePathname();
  const { workspaces } = useWorkspaceHub();
  const activeWorkspace = workspaces.find((workspace) =>
    pathname.startsWith(`/workspaces/${workspace.id}`),
  );

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-700 bg-[#3f3f44] px-6 text-white">
      <div className="flex h-full items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span>{activeWorkspace ? activeWorkspace.name : "Workspaces"}</span>
          {activeWorkspace ? <ChevronDown className="h-4 w-4 text-slate-300" /> : null}
        </div>
      </div>
    </header>
  );
}
