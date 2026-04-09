import { ExternalLink } from "lucide-react";

import {
  getLiveAppSummary,
  LiveWorkspaceGroup,
} from "@/lib/live-app-discovery";

interface LiveAppLauncherProps {
  workspaces: LiveWorkspaceGroup[];
}

export function LiveAppLauncher({ workspaces }: LiveAppLauncherProps) {
  const summary = getLiveAppSummary(workspaces);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <section className="overflow-hidden rounded-[36px] border border-white/70 bg-white/85 p-6 shadow-[0_32px_120px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-700">
              Live App Launcher
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Workspace Hub
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              Der Hub scannt die lokale Workspace-Struktur und zeigt nur Apps, die in
              ihrer <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.95em]">.workspace-hub.json</code>{" "}
              auf <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.95em]">Live</code> stehen. Ein Klick
              oeffnet die Ziel-App direkt in einem neuen Tab.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <MetricCard label="Workspaces" value={String(summary.workspaces)} />
            <MetricCard label="Streams" value={String(summary.streams)} />
            <MetricCard label="Live Apps" value={String(summary.apps)} />
          </div>
        </div>
      </section>

      {workspaces.length ? (
        <div className="space-y-8">
          {workspaces.map((workspace) => (
            <section
              key={workspace.name}
              className="rounded-[32px] border border-white/70 bg-white/80 p-5 shadow-[0_24px_90px_rgba(15,23,42,0.06)] backdrop-blur sm:p-6 lg:p-7"
            >
              <div className="flex flex-col gap-2 border-b border-slate-200/80 pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Workspace
                </p>
                <h2 className="text-2xl font-semibold text-slate-950">
                  {workspace.name}
                </h2>
              </div>

              <div className="mt-6 space-y-7">
                {workspace.streams.map((stream) => (
                  <div key={`${workspace.name}-${stream.name}`} className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-slate-900">
                          {stream.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {stream.apps.length} aktive App
                          {stream.apps.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {stream.apps.map((app) => (
                        <a
                          key={`${workspace.name}-${stream.name}-${app.directoryName}`}
                          className="group flex min-h-[220px] flex-col rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.95))] p-5 transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_22px_50px_rgba(14,116,144,0.14)]"
                          href={app.url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-3">
                              <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                                Live
                              </span>
                              <h3 className="text-xl font-semibold text-slate-950">
                                {app.name}
                              </h3>
                            </div>
                            <span className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition group-hover:border-sky-200 group-hover:text-sky-700">
                              <ExternalLink className="h-4 w-4" />
                            </span>
                          </div>

                          <p className="mt-4 text-sm leading-7 text-slate-600">
                            {app.description}
                          </p>

                          {app.tags.length ? (
                            <div className="mt-5 flex flex-wrap gap-2">
                              {app.tags.map((tag) => (
                                <span
                                  key={`${app.directoryName}-${tag}`}
                                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          ) : null}

                          <div className="mt-auto pt-6 text-sm font-semibold text-sky-700">
                            App in neuem Tab oeffnen
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="rounded-[32px] border border-dashed border-slate-300 bg-white/75 p-10 text-center shadow-[0_20px_70px_rgba(15,23,42,0.05)]">
          <h2 className="text-2xl font-semibold text-slate-950">
            Keine Live-Apps gefunden
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Lege in den App-Ordnern eine <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.95em]">.workspace-hub.json</code>{" "}
            mit <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.95em]">&quot;status&quot;: &quot;Live&quot;</code> und einem{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.95em]">url</code>-Feld an, damit die App hier
            erscheint.
          </p>
        </section>
      )}
    </main>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50/80 px-5 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
