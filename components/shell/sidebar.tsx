"use client";

import { useMemo } from "react";
import {
  AppWindow,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Layers3,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";
import { useWorkspaceHub } from "@/providers/workspace-hub-provider";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    activeStreamId,
    apps,
    setActiveStreamId,
    setSelectedAppId,
    startApp,
    streams,
    workspaces,
  } = useWorkspaceHub();

  const isLaunchPage = pathname === "/launch";
  const launchWorkspaceId = searchParams.get("workspaceId");
  const launchStreamDirectoryName = searchParams.get("streamDirectoryName");
  const launchAppDirectoryName = searchParams.get("appDirectoryName");

  const activeWorkspace = workspaces.find((workspace) =>
    pathname.startsWith(`/workspaces/${workspace.id}`),
  ) ?? workspaces.find((workspace) => isLaunchPage && workspace.id === launchWorkspaceId);

  const workspaceStreams = useMemo(
    () =>
      activeWorkspace
        ? streams
            .filter((stream) => stream.workspaceId === activeWorkspace.id)
            .sort((left, right) => left.position - right.position)
        : [],
    [activeWorkspace, streams],
  );

  const visibleApps = useMemo(
    () =>
      activeWorkspace
        ? apps
            .filter((app) => app.workspaceId === activeWorkspace.id)
            .sort((left, right) => left.position - right.position)
        : [],
    [activeWorkspace, apps],
  );

  const launchStream = isLaunchPage
    ? workspaceStreams.find(
        (stream) => stream.directoryName === launchStreamDirectoryName,
      ) ?? null
    : null;
  const expandedStreamId = launchStream?.id ?? activeStreamId;
  const activeAppId = isLaunchPage
    ? visibleApps.find((app) => app.directoryName === launchAppDirectoryName)?.id ?? null
    : null;

  const openLaunchApp = (appId: string) => {
    if (!activeWorkspace) {
      return;
    }

    const app = visibleApps.find((entry) => entry.id === appId);
    const stream = app ? workspaceStreams.find((entry) => entry.id === app.streamId) : null;

    if (!app || !stream) {
      return;
    }

    startApp(appId);
    setActiveStreamId(stream.id);
    setSelectedAppId(null);

    const params = new URLSearchParams({
      workspaceId: activeWorkspace.id,
      workspaceName: activeWorkspace.name,
      workspaceDirectoryName: activeWorkspace.directoryName,
      streamName: stream.name,
      streamDirectoryName: stream.directoryName,
      appName: app.name,
      appDirectoryName: app.directoryName,
    });

    router.push(`/launch?${params.toString()}`);
  };

  return (
    <aside className="hidden h-screen w-[300px] shrink-0 border-r border-slate-200 bg-white xl:flex xl:flex-col">
      <div className="flex h-14 items-center border-b border-slate-200 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-600 text-xs font-semibold text-white">
            W
          </div>
          <span className="text-lg font-semibold text-slate-900">Workspace Hub</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {!activeWorkspace ? (
          <div className="space-y-2">
            <div className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Workspaces
            </div>
            {workspaces.map((workspace) => (
              <Link
                key={workspace.id}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                href={`/workspaces/${workspace.id}`}
              >
                <FolderKanban className="h-4 w-4 text-slate-400" />
                {workspace.name}
              </Link>
            ))}
          </div>
        ) : (
          <>
            <Link
              className="mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              href="/"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Workspaces
            </Link>

            <div className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-900">
              {activeWorkspace.name}
            </div>

            <div className="mt-2 space-y-1">
              {workspaceStreams.map((stream) => {
                const streamApps = visibleApps
                  .filter((app) => app.streamId === stream.id)
                  .sort((left, right) => left.position - right.position);
                const isExpanded = expandedStreamId === stream.id;

                return (
                  <div key={stream.id}>
                    <button
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition",
                        isExpanded
                          ? "bg-slate-100 text-slate-900"
                          : "text-slate-700 hover:bg-slate-50",
                      )}
                      onClick={() => {
                        setSelectedAppId(null);
                        setActiveStreamId(stream.id);

                        if (isLaunchPage) {
                          router.push(`/workspaces/${activeWorkspace.id}`);
                        }
                      }}
                      type="button"
                    >
                      <span className="flex items-center gap-3">
                        <Layers3 className="h-4 w-4 text-slate-400" />
                        {stream.name}
                      </span>
                      {isExpanded ? (
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                          {streamApps.length}
                        </span>
                      )}
                    </button>

                    {isExpanded ? (
                      <div className="ml-8 mt-1 space-y-1">
                        {streamApps.length ? (
                          streamApps.map((app) => {
                            const isActiveApp = activeAppId === app.id;

                            return (
                              <button
                                key={app.id}
                                className={cn(
                                  "flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition",
                                  isActiveApp
                                    ? "bg-violet-50 font-medium text-violet-700"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                                )}
                                onClick={() => {
                                  if (isLaunchPage) {
                                    openLaunchApp(app.id);
                                  } else {
                                    setSelectedAppId(app.id);
                                    setActiveStreamId(stream.id);
                                  }
                                }}
                                type="button"
                              >
                                <AppWindow
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    isActiveApp ? "text-violet-500" : "text-slate-400",
                                  )}
                                />
                                <span className="truncate">{app.name}</span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="rounded-lg px-3 py-2 text-xs text-slate-400">
                            Keine Apps
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="border-t border-slate-200 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-medium text-slate-700">
            U
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">User</p>
            <p className="text-xs text-slate-500">Pro Plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
