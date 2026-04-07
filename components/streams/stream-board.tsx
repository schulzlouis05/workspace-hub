"use client";

import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { Plus } from "lucide-react";

import { AppCard } from "@/components/apps/app-card";
import { StreamDialog } from "@/components/dialogs/stream-dialog";
import { StreamColumn } from "@/components/streams/stream-column";
import { AppItem, Stream } from "@/types/workspace-hub";

interface StreamBoardProps {
  streams: Stream[];
  apps: AppItem[];
  workspaceId: string;
  onOpenApp: (appId: string) => void;
  onEditApp: (appId: string) => void;
  onStartApp: (appId: string) => void;
  onCreateApp: (streamId?: string) => void;
  onCreateStream: (input: {
    workspaceId: string;
    name: string;
    description: string;
    tint: Stream["tint"];
  }) => void;
  onUpdateStream: (
    streamId: string,
    updates: Pick<Stream, "name" | "description" | "tint">,
  ) => void;
  onMoveApp: (input: {
    appId: string;
    fromStreamId: string;
    toStreamId: string;
    sourceIndex: number;
    destinationIndex: number;
  }) => void;
}

export function StreamBoard({
  streams,
  apps,
  workspaceId,
  onCreateApp,
  onCreateStream,
  onEditApp,
  onMoveApp,
  onOpenApp,
  onStartApp,
  onUpdateStream,
}: StreamBoardProps) {
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingStream, setEditingStream] = useState<Stream | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
  );

  const orderedStreams = [...streams].sort((left, right) => left.position - right.position);
  const orderedApps = [...apps].sort((left, right) => left.position - right.position);
  const activeApp = orderedApps.find((app) => app.id === activeAppId) ?? null;

  const getStreamApps = (streamId: string) =>
    orderedApps.filter((app) => app.streamId === streamId);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveAppId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveAppId(null);

    if (!over) {
      return;
    }

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== "app") {
      return;
    }

    const sourceStreamId = String(activeData.streamId);
    const sourceApps = getStreamApps(sourceStreamId);
    const sourceIndex = sourceApps.findIndex((app) => app.id === active.id);

    if (sourceIndex === -1) {
      return;
    }

    if (overData?.type === "app") {
      const destinationStreamId = String(overData.streamId);
      const destinationApps = getStreamApps(destinationStreamId);
      const destinationIndex = destinationApps.findIndex((app) => app.id === over.id);

      if (destinationIndex === -1) {
        return;
      }

      onMoveApp({
        appId: String(active.id),
        fromStreamId: sourceStreamId,
        toStreamId: destinationStreamId,
        sourceIndex,
        destinationIndex,
      });
      return;
    }

    if (overData?.type === "stream") {
      const destinationStreamId = String(overData.streamId);
      const destinationApps = getStreamApps(destinationStreamId);

      onMoveApp({
        appId: String(active.id),
        fromStreamId: sourceStreamId,
        toStreamId: destinationStreamId,
        sourceIndex,
        destinationIndex: destinationApps.length,
      });
    }
  };

  return (
    <>
      <DndContext
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
        onDragStart={handleDragStart}
        sensors={sensors}
      >
        <div className="flex min-h-[58vh] gap-5 overflow-x-auto pb-4" id="stream-board">
          {orderedStreams.map((stream) => (
            <StreamColumn
              key={stream.id}
              apps={getStreamApps(stream.id)}
              onEditApp={onEditApp}
              onEditStream={setEditingStream}
              onNewApp={onCreateApp}
              onOpenApp={onOpenApp}
              onStartApp={onStartApp}
              stream={stream}
            />
          ))}

          <div className="w-[260px] flex-shrink-0">
            <button
              className="flex h-full min-h-[220px] w-full flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-white text-sm text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
              onClick={() => setCreateOpen(true)}
              type="button"
            >
              <div className="mb-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <Plus className="h-5 w-5" />
              </div>
              Stream anlegen
            </button>
          </div>
        </div>

        <DragOverlay>
          {activeApp ? (
            <div className="w-[300px] rotate-1 opacity-95">
              <AppCard
                app={activeApp}
                dragDisabled
                onEdit={() => undefined}
                onOpen={() => undefined}
                onStart={() => undefined}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <StreamDialog
        mode="create"
        onClose={() => setCreateOpen(false)}
        onSubmit={(input) =>
          onCreateStream({
            workspaceId,
            ...input,
          })
        }
        open={createOpen}
      />

      <StreamDialog
        mode="edit"
        onClose={() => setEditingStream(null)}
        onSubmit={(input) => {
          if (editingStream) {
            onUpdateStream(editingStream.id, input);
          }
        }}
        open={Boolean(editingStream)}
        stream={editingStream ?? undefined}
      />
    </>
  );
}
