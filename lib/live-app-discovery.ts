import path from "node:path";
import { readdir, readFile } from "node:fs/promises";

type WorkspaceHubMeta = {
  description?: string;
  name?: string;
  status?: string;
  tags?: unknown;
  url?: string;
};

export interface LiveAppRecord {
  description: string;
  directoryName: string;
  name: string;
  tags: string[];
  url: string;
}

export interface LiveStreamGroup {
  apps: LiveAppRecord[];
  name: string;
}

export interface LiveWorkspaceGroup {
  name: string;
  streams: LiveStreamGroup[];
}

function getWorkspacesRoot() {
  const configuredRoot = process.env.WORKSPACE_HUB_DATA_ROOT?.trim();

  if (configuredRoot) {
    return path.resolve(configuredRoot);
  }

  return path.join(process.cwd(), "workspace-data", "Workspaces");
}

async function listDirectories(directoryPath: string) {
  try {
    const entries = await readdir(directoryPath, { withFileTypes: true });

    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((left, right) => left.localeCompare(right));
  } catch {
    return [];
  }
}

function normalizeTags(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function normalizeAppUrl(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  return `/${trimmed.replace(/^\/+/, "")}`;
}

async function readLiveAppMeta(metaPath: string) {
  try {
    const raw = await readFile(metaPath, "utf8");
    const parsed = JSON.parse(raw) as WorkspaceHubMeta;
    const status = parsed.status?.trim().toLowerCase();
    const url = normalizeAppUrl(parsed.url);

    if (status !== "live" || !url) {
      return null;
    }

    return {
      description: parsed.description?.trim() || "Keine Beschreibung hinterlegt.",
      name: parsed.name?.trim() || "Unbenannte App",
      tags: normalizeTags(parsed.tags),
      url,
    };
  } catch {
    return null;
  }
}

export async function getLiveWorkspaceGroups(): Promise<LiveWorkspaceGroup[]> {
  const workspacesRoot = getWorkspacesRoot();
  const workspaceNames = await listDirectories(workspacesRoot);
  const workspaces = await Promise.all(
    workspaceNames.map(async (workspaceName) => {
      const streamsRoot = path.join(workspacesRoot, workspaceName, "Streams");
      const streamNames = await listDirectories(streamsRoot);
      const streams = await Promise.all(
        streamNames.map(async (streamName) => {
          const appsRoot = path.join(streamsRoot, streamName, "Apps");
          const appDirectoryNames = await listDirectories(appsRoot);
          const apps = (
            await Promise.all(
              appDirectoryNames.map(async (appDirectoryName) => {
                const meta = await readLiveAppMeta(
                  path.join(appsRoot, appDirectoryName, ".workspace-hub.json"),
                );

                if (!meta) {
                  return null;
                }

                return {
                  ...meta,
                  directoryName: appDirectoryName,
                } satisfies LiveAppRecord;
              }),
            )
          ).filter((app): app is LiveAppRecord => Boolean(app));

          if (!apps.length) {
            return null;
          }

          return {
            apps,
            name: streamName,
          } satisfies LiveStreamGroup;
        }),
      );

      const filteredStreams = streams.filter(
        (stream): stream is LiveStreamGroup => Boolean(stream),
      );

      if (!filteredStreams.length) {
        return null;
      }

      return {
        name: workspaceName,
        streams: filteredStreams,
      } satisfies LiveWorkspaceGroup;
    }),
  );

  return workspaces.filter(
    (workspace): workspace is LiveWorkspaceGroup => Boolean(workspace),
  );
}

export function getLiveAppSummary(workspaces: LiveWorkspaceGroup[]) {
  return workspaces.reduce(
    (summary, workspace) => {
      summary.workspaces += 1;
      summary.streams += workspace.streams.length;
      summary.apps += workspace.streams.reduce(
        (count, stream) => count + stream.apps.length,
        0,
      );
      return summary;
    },
    { apps: 0, streams: 0, workspaces: 0 },
  );
}
