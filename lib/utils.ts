import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import {
  AppStatus,
  StreamTint,
  WorkspaceAccent,
} from "@/types/workspace-hub";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now()
    .toString(36)
    .slice(-4)}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function formatRelativeTime(value: string) {
  const now = Date.now();
  const then = new Date(value).getTime();
  const diff = Math.max(0, now - then);

  const units = [
    { label: "Tag", labelPlural: "Tagen", value: 1000 * 60 * 60 * 24 },
    { label: "Stunde", labelPlural: "Stunden", value: 1000 * 60 * 60 },
    { label: "Minute", labelPlural: "Minuten", value: 1000 * 60 },
  ];

  for (const unit of units) {
    if (diff >= unit.value) {
      const amount = Math.floor(diff / unit.value);
      const label = amount === 1 ? unit.label : unit.labelPlural;
      return `vor ${amount} ${label}`;
    }
  }

  return "gerade eben";
}

export function formatTodayLabel() {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date());
}

export function getStatusClasses(status: AppStatus) {
  switch (status) {
    case "Live":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "In Arbeit":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "Ideen":
    default:
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

export function getWorkspaceAccentClasses(accent: WorkspaceAccent) {
  switch (accent) {
    case "emerald":
      return "from-emerald-100 via-emerald-50 to-transparent";
    case "amber":
      return "from-amber-100 via-amber-50 to-transparent";
    case "violet":
      return "from-violet-100 via-violet-50 to-transparent";
    case "cyan":
    default:
      return "from-cyan-100 via-cyan-50 to-transparent";
  }
}

export function getStreamTintClasses(tint: StreamTint) {
  switch (tint) {
    case "violet":
      return "border-violet-100 bg-violet-50/80";
    case "amber":
      return "border-amber-100 bg-amber-50/80";
    case "emerald":
      return "border-emerald-100 bg-emerald-50/80";
    case "rose":
      return "border-rose-100 bg-rose-50/80";
    case "slate":
      return "border-slate-200 bg-slate-50/80";
    case "cyan":
    default:
      return "border-cyan-100 bg-cyan-50/80";
  }
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
