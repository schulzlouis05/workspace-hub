"use client";

import { Edit3, ExternalLink, Play } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";
import { AppItem } from "@/types/workspace-hub";

interface AppCardProps {
  app: AppItem;
  onEdit: (appId: string) => void;
  onOpen: (appId: string) => void;
  onStart: (appId: string) => void;
  dragDisabled?: boolean;
}

export function AppCard({
  app,
  onEdit,
  onOpen,
  onStart,
}: AppCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-lg font-medium text-slate-900">{app.name}</h4>
            <Badge status={app.status}>{app.status}</Badge>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            {app.description}
          </p>
        </div>
      </div>

      {app.tags.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {app.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-400">{formatRelativeTime(app.lastUpdated)}</p>
        <div className="flex items-center gap-2">
          <button
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
            onClick={() => onStart(app.id)}
            title="Starten"
            type="button"
          >
            <Play className="h-4 w-4" />
          </button>
          <button
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
            onClick={() => onEdit(app.id)}
            title="Bearbeiten"
            type="button"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
            onClick={() => onOpen(app.id)}
            title="Oeffnen"
            type="button"
          >
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
