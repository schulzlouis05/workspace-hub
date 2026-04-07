"use client";

import { useEffect } from "react";
import { Bot, Code2, Eye, Play, Settings2, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/utils";
import { AppItem, Stream } from "@/types/workspace-hub";

interface AppDetailDrawerProps {
  app: AppItem | null;
  stream?: Stream;
  open: boolean;
  onClose: () => void;
  onOpen: (appId: string) => void;
  onEdit: (appId: string) => void;
  onStart: (appId: string) => void;
}

const placeholderPanels = [
  {
    icon: Eye,
    title: "Preview",
    description: "Platz fuer eine spaetere Vorschau.",
  },
  {
    icon: Code2,
    title: "Logs",
    description: "Platz fuer Logs und Runtime-Infos.",
  },
  {
    icon: Bot,
    title: "AI-Chat",
    description: "Platz fuer projektbezogene AI-Unterstuetzung.",
  },
  {
    icon: Settings2,
    title: "Einstellungen",
    description: "Platz fuer app-spezifische Optionen.",
  },
];

export function AppDetailDrawer({
  app,
  open,
  stream,
  onClose,
  onEdit,
  onOpen,
  onStart,
}: AppDetailDrawerProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (!open || !app) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm">
      <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-[520px] overflow-y-auto border-l border-slate-200 bg-[#fbfaf6] p-6 shadow-xl animate-slide-in">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">App</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">{app.name}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {app.description}
            </p>
          </div>
          <button
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Badge status={app.status}>{app.status}</Badge>
          {stream ? <Badge tint={stream.tint}>{stream.name}</Badge> : null}
          <Badge>{formatRelativeTime(app.lastUpdated)}</Badge>
        </div>

        {app.tags.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {app.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Button className="gap-2" onClick={() => onStart(app.id)}>
            <Play className="h-4 w-4" />
            Starten
          </Button>
          <Button onClick={() => onEdit(app.id)} variant="secondary">
            Bearbeiten
          </Button>
          <Button onClick={() => onOpen(app.id)} variant="secondary">
            Oeffnen
          </Button>
        </div>

        <div className="mt-8 grid gap-4">
          {placeholderPanels.map((panel) => (
            <div
              key={panel.title}
              className="rounded-[20px] border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                  <panel.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-900">{panel.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {panel.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
