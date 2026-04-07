"use client";

import { CheckCircle2, X } from "lucide-react";

import { useWorkspaceHub } from "@/providers/workspace-hub-provider";

export function ToastStack() {
  const { notices, dismissNotice } = useWorkspaceHub();

  if (!notices.length) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[70] flex w-full max-w-sm flex-col gap-3">
      {notices.map((notice) => (
        <div
          key={notice.id}
          className="pointer-events-auto rounded-3xl border border-slate-200 bg-white p-4 shadow-lg backdrop-blur animate-slide-in"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-emerald-100 p-2 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900">{notice.title}</p>
              <p className="mt-1 text-sm text-slate-600">{notice.message}</p>
            </div>
            <button
              className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              onClick={() => dismissNotice(notice.id)}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
