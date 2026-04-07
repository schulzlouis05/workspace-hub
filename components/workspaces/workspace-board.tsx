"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FolderPlus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { AppCard } from "@/components/apps/app-card";
import { AppDetailDrawer } from "@/components/apps/app-detail-drawer";
import { AppDialog } from "@/components/dialogs/app-dialog";
import { StreamDialog } from "@/components/dialogs/stream-dialog";
import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { useWorkspaceHub } from "@/providers/workspace-hub-provider";
import { Stream } from "@/types/workspace-hub";

interface WorkspaceBoardProps {
  workspaceId: string;
}

export function WorkspaceBoard({ workspaceId }: WorkspaceBoardProps) {
  const router = useRouter();
  const {
    activeStreamId,
    apps,
    createApp,
    createStream,
    selectedApp,
    setActiveStreamId,
    setSelectedAppId,
    startApp,
    streams,
    updateApp,
    updateStream,
    workspaces,
  } = useWorkspaceHub();

  const [appDialogOpen, setAppDialogOpen] = useState(false);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [streamDialogOpen, setStreamDialogOpen] = useState(false);
  const [editingStream, setEditingStream] = useState<Stream | null>(null);

  const workspace = workspaces.find((entry) => entry.id === workspaceId);
  const workspaceStreams = useMemo(
    () =>
      streams
        .filter((stream) => stream.workspaceId === workspaceId)
        .sort((left, right) => left.position - right.position),
    [streams, workspaceId],
  );
  const workspaceApps = useMemo(
    () =>
      apps
        .filter((app) => app.workspaceId === workspaceId)
        .sort((left, right) => left.position - right.position),
    [apps, workspaceId],
  );

  useEffect(() => {
    if (!workspaceStreams.length) {
      return;
    }

    const activeStreamStillExists = workspaceStreams.some(
      (stream) => stream.id === activeStreamId,
    );
    if (!activeStreamStillExists) {
      setActiveStreamId(workspaceStreams[0].id);
    }
  }, [activeStreamId, setActiveStreamId, workspaceStreams]);

  if (!workspace) {
    return (
      <section className="flex min-h-[72vh] items-center justify-center">
        <div className="max-w-xl rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">
            Workspace nicht gefunden
          </h2>
          <div className="mt-6 flex justify-center">
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Zurueck
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const activeStream =
    workspaceStreams.find((stream) => stream.id === activeStreamId) ??
    workspaceStreams[0];
  const visibleApps = activeStream
    ? workspaceApps.filter((app) => app.streamId === activeStream.id)
    : workspaceApps;
  const editingApp =
    editingAppId
      ? workspaceApps.find((app) => app.id === editingAppId) ?? null
      : null;
  const workspaceSelectedApp =
    selectedApp && selectedApp.workspaceId === workspaceId ? selectedApp : null;
  const selectedStream = workspaceSelectedApp
    ? workspaceStreams.find((stream) => stream.id === workspaceSelectedApp.streamId)
    : undefined;

  const launchApp = (appId: string) => {
    const app = workspaceApps.find((entry) => entry.id === appId);
    const stream = app ? workspaceStreams.find((entry) => entry.id === app.streamId) : null;

    if (!workspace || !app || !stream) {
      return;
    }

    startApp(appId);
    setSelectedAppId(null);

    const params = new URLSearchParams({
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      workspaceDirectoryName: workspace.directoryName,
      streamName: stream.name,
      streamDirectoryName: stream.directoryName,
      appName: app.name,
      appDirectoryName: app.directoryName,
    });

    router.push(`/launch?${params.toString()}`);
  };

  return (
    <>
      <section className="mx-auto max-w-7xl">
        <div className="rounded-b-2xl border border-t-0 border-slate-200 bg-[#f3f3f4] px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Button asChild className="mb-4 px-0" size="sm" variant="ghost">
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Workspaces
                </Link>
              </Button>
              <h1 className="text-3xl font-semibold text-slate-900">{workspace.name}</h1>
              <p className="mt-2 text-sm text-slate-500">
                {activeStream
                  ? `Aktiver Stream: ${activeStream.name} - ${pluralize(visibleApps.length, "App")}`
                  : "Keine Streams vorhanden"}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                className="gap-2"
                onClick={() => {
                  setEditingAppId(null);
                  setAppDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                New App
              </Button>
              {activeStream ? (
                <Button onClick={() => setEditingStream(activeStream)} variant="secondary">
                  Stream bearbeiten
                </Button>
              ) : null}
              <Button
                className="gap-2"
                onClick={() => {
                  setEditingStream(null);
                  setStreamDialogOpen(true);
                }}
                variant="secondary"
              >
                <FolderPlus className="h-4 w-4" />
                Neuer Stream
              </Button>
            </div>
          </div>
        </div>

        <div
          className="border-x border-b border-slate-200 bg-[#f6f6f7] px-6 py-6"
          id="workspace-settings"
        >
          {visibleApps.length ? (
            <div className="grid gap-4 xl:grid-cols-3 2xl:grid-cols-4">
              {visibleApps.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  onEdit={(appId) => {
                    setEditingAppId(appId);
                    setAppDialogOpen(true);
                  }}
                  onOpen={(appId) => setSelectedAppId(appId)}
                  onStart={launchApp}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
              <p className="text-base font-medium text-slate-900">
                In diesem Stream gibt es noch keine Apps.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Lege die erste App an und vergib danach Status wie Live, In Arbeit oder
                Ideen.
              </p>
              <div className="mt-6">
                <Button
                  className="gap-2"
                  onClick={() => {
                    setEditingAppId(null);
                    setAppDialogOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Erste App anlegen
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <AppDialog
        initialApp={editingApp}
        initialStreamId={activeStream?.id}
        onClose={() => {
          setAppDialogOpen(false);
          setEditingAppId(null);
        }}
        onSubmit={(input) => {
          if (editingApp) {
            updateApp({
              appId: editingApp.id,
              ...input,
            });
          } else {
            createApp({
              workspaceId,
              ...input,
            });
          }
        }}
        open={appDialogOpen}
        streams={workspaceStreams}
      />

      <StreamDialog
        mode={editingStream ? "edit" : "create"}
        onClose={() => {
          setStreamDialogOpen(false);
          setEditingStream(null);
        }}
        onSubmit={(input) => {
          if (editingStream) {
            updateStream(editingStream.id, input);
          } else {
            createStream({
              workspaceId,
              ...input,
            });
          }
        }}
        open={streamDialogOpen || Boolean(editingStream)}
        stream={editingStream ?? undefined}
      />

      <AppDetailDrawer
        app={workspaceSelectedApp}
        onClose={() => setSelectedAppId(null)}
        onEdit={(appId) => {
          setSelectedAppId(null);
          setEditingAppId(appId);
          setAppDialogOpen(true);
        }}
        onOpen={launchApp}
        onStart={launchApp}
        open={Boolean(workspaceSelectedApp)}
        stream={selectedStream}
      />
    </>
  );
}
