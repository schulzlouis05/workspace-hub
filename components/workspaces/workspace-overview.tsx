"use client";

import { WorkspaceCard } from "@/components/workspaces/workspace-card";
import { useWorkspaceHub } from "@/providers/workspace-hub-provider";

export function WorkspaceOverview() {
  const { apps, streams, workspaces } = useWorkspaceHub();

  return (
    <section className="mx-auto max-w-6xl animate-fade-in">
      <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-6 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Workspaces</h1>
        <p className="mt-2 text-sm text-slate-500">
          Aktuell sind nur die beiden gewuenschten Workspaces vorbereitet. Die Hub-Metadaten liegen unter
          <span className="font-medium text-slate-700"> hub/workspace-data/Workspaces</span>.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {workspaces.map((workspace) => (
          <WorkspaceCard
            key={workspace.id}
            appCount={apps.filter((app) => app.workspaceId === workspace.id).length}
            streamCount={streams.filter((stream) => stream.workspaceId === workspace.id).length}
            workspace={workspace}
          />
        ))}
      </div>
    </section>
  );
}
