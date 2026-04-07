"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { MoreHorizontal, Plus } from "lucide-react";

import { AppCard } from "@/components/apps/app-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getStreamTintClasses } from "@/lib/utils";
import { AppItem, Stream } from "@/types/workspace-hub";

interface StreamColumnProps {
  stream: Stream;
  apps: AppItem[];
  onEditStream: (stream: Stream) => void;
  onNewApp: (streamId: string) => void;
  onOpenApp: (appId: string) => void;
  onEditApp: (appId: string) => void;
  onStartApp: (appId: string) => void;
}

export function StreamColumn({
  stream,
  apps,
  onEditApp,
  onEditStream,
  onNewApp,
  onOpenApp,
  onStartApp,
}: StreamColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `stream:${stream.id}`,
    data: {
      type: "stream",
      streamId: stream.id,
    },
  });

  return (
    <section className="flex h-full w-[320px] flex-shrink-0 flex-col">
      <header className="mb-3 flex items-start justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">{stream.name}</h3>
            <Badge tint={stream.tint}>{apps.length}</Badge>
          </div>
          <p className="mt-2 text-sm text-slate-500">{stream.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            className="h-9 w-9 rounded-xl p-0"
            onClick={() => onNewApp(stream.id)}
            variant="ghost"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            className="h-9 w-9 rounded-xl p-0"
            onClick={() => onEditStream(stream)}
            variant="secondary"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div
        className={cn(
          "flex min-h-[280px] flex-1 flex-col rounded-[24px] border p-3 transition",
          getStreamTintClasses(stream.tint),
          isOver ? "border-blue-300 bg-blue-50" : "",
        )}
        ref={setNodeRef}
      >
        <SortableContext items={apps.map((app) => app.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-1 flex-col gap-3">
            {apps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onEdit={onEditApp}
                onOpen={onOpenApp}
                onStart={onStartApp}
              />
            ))}

            {!apps.length ? (
              <div className="flex flex-1 items-center justify-center rounded-[20px] border border-dashed border-slate-200 bg-white/70 px-4 py-8 text-center text-sm text-slate-500">
                Noch keine Apps in diesem Stream.
              </div>
            ) : null}
          </div>
        </SortableContext>
      </div>
    </section>
  );
}
