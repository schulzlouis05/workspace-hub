"use client";

import { useEffect, useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";

import {
  getApiErrorMessage,
  parseJsonResponse,
} from "@/lib/http";

interface AppLauncherProps {
  appDirectoryName: string;
  appName: string;
  streamDirectoryName: string;
  streamName: string;
  workspaceDirectoryName: string;
  workspaceId: string;
  workspaceName: string;
}

type LaunchState =
  | {
      status: "loading";
      message: string;
    }
  | {
      status: "error";
      message: string;
    }
  | {
      status: "ready";
      frameKey: number;
      message: string;
      url: string;
    };

export function AppLauncher({
  appDirectoryName,
  appName,
  streamDirectoryName,
  workspaceDirectoryName,
}: AppLauncherProps) {
  const [launchAttempt, setLaunchAttempt] = useState(0);
  const [launchState, setLaunchState] = useState<LaunchState>({
    status: "loading",
    message: "App wird gestartet...",
  });
  const requestBody = useMemo(
    () => ({
      workspaceName: workspaceDirectoryName,
      streamName: streamDirectoryName,
      appName: appDirectoryName,
    }),
    [appDirectoryName, streamDirectoryName, workspaceDirectoryName],
  );

  useEffect(() => {
    let cancelled = false;

    const startApp = async () => {
      setLaunchState({
        status: "loading",
        message:
          launchAttempt > 0
            ? "App wird wieder verbunden..."
            : "App wird gestartet...",
      });

      try {
        const response = await fetch("/api/apps/start", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });

        const result = await parseJsonResponse<{
          ok?: boolean;
          error?: string;
          url?: string;
        }>(response, "Die Startantwort der App war ungueltig.");

        if (!response.ok || !result.ok || !result.url) {
          throw new Error(
            getApiErrorMessage(
              result,
              "Die App konnte nicht gestartet werden.",
              response.status,
            ),
          );
        }

        if (!cancelled) {
          setLaunchState({
            status: "ready",
            frameKey: Date.now(),
            message: "App laeuft lokal.",
            url: result.url,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setLaunchState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Die App konnte nicht gestartet werden.",
          });
        }
      }
    };

    void startApp();

    return () => {
      cancelled = true;
    };
  }, [launchAttempt, requestBody]);

  useEffect(() => {
    if (launchState.status !== "ready") {
      return;
    }

    let cancelled = false;
    let isChecking = false;

    const interval = window.setInterval(async () => {
      if (cancelled || isChecking) {
        return;
      }

      isChecking = true;

      try {
        const response = await fetch("/api/apps/status", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });

        const result = await parseJsonResponse<{
          ok?: boolean;
          status?: "running" | "offline" | "not-started";
        }>(response, "Die Statusantwort der App war ungueltig.");

        if (!response.ok || !result.ok || result.status === "running") {
          return;
        }

        if (!cancelled) {
          setLaunchAttempt((current) => current + 1);
        }
      } catch {
        if (!cancelled) {
          setLaunchAttempt((current) => current + 1);
        }
      } finally {
        isChecking = false;
      }
    }, 12000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [launchState.status, requestBody]);

  return (
    <section className="h-full w-full bg-white">
      {launchState.status === "loading" ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#f6f8fb] text-center">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-500" />
          <p className="text-sm text-slate-600">{launchState.message}</p>
        </div>
      ) : null}

      {launchState.status === "error" ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-rose-50 px-6 text-center">
          <p className="text-base font-medium text-rose-800">
            Die App konnte nicht gestartet werden.
          </p>
          <p className="max-w-xl text-sm leading-6 text-rose-700">
            {launchState.message}
          </p>
        </div>
      ) : null}

      {launchState.status === "ready" ? (
        <iframe
          key={launchState.frameKey}
          className="h-full w-full border-0 bg-white"
          src={launchState.url}
          title={appName}
        />
      ) : null}
    </section>
  );
}
