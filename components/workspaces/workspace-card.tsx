import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { Workspace } from "@/types/workspace-hub";

interface WorkspaceCardProps {
  workspace: Workspace;
  appCount: number;
  streamCount: number;
}

export function WorkspaceCard({
  workspace,
  appCount,
  streamCount,
}: WorkspaceCardProps) {
  return (
    <article className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
          <FolderKanban className="h-5 w-5" />
        </div>
        <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
          {pluralize(streamCount, "Stream")}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="text-2xl font-semibold text-slate-900">{workspace.name}</h2>
        <p className="mt-2 text-sm text-slate-500">{workspace.description}</p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
        <p className="text-sm text-slate-500">{pluralize(appCount, "App")}</p>
        <Button asChild size="sm">
          <Link href={`/workspaces/${workspace.id}`}>
            Oeffnen
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
