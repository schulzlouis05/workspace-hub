import { constants } from "fs";
import {
  access,
  mkdir,
  readFile,
  readdir,
  rename,
  stat,
  writeFile,
} from "fs/promises";
import path from "path";

import {
  AppStatus,
  WorkspaceFilesystemSnapshot,
} from "@/types/workspace-hub";

interface AppMetaRecord {
  name?: string;
  description?: string;
  status?: AppStatus;
  tags?: string[];
  lastUpdated?: string;
}

interface AppLocation {
  workspaceName: string;
  streamName: string;
  appName: string;
}

interface WriteAppMetaInput extends AppLocation {
  meta: AppMetaRecord;
}

const DEFAULT_APP_DESCRIPTION = "App aus dem Dateisystem.";
const DEFAULT_STREAM_DESCRIPTION = "Stream aus dem Dateisystem.";
const DEFAULT_WORKSPACE_DESCRIPTION = "Workspace aus dem Dateisystem.";

export function workspaceRoot() {
  const configuredRoot = process.env.WORKSPACE_HUB_DATA_ROOT?.trim();

  if (configuredRoot) {
    return path.resolve(configuredRoot);
  }

  return path.join(process.cwd(), "workspace-data", "Workspaces");
}

function assertSafeSegment(value: string, label: string) {
  if (!value || value.includes("..") || value.includes("/") || value.includes("\\")) {
    throw new Error(`Invalid ${label}`);
  }
}

function isValidStatus(value: unknown): value is AppStatus {
  return value === "Ideen" || value === "In Arbeit" || value === "Live";
}

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function toDisplayName(value: string) {
  return value
    .split(/[\s-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

async function directoryExists(targetPath: string) {
  try {
    await access(targetPath, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function listDirectories(targetPath: string) {
  if (!(await directoryExists(targetPath))) {
    return [];
  }

  const entries = await readdir(targetPath, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isDirectory())
    .sort((left, right) => left.name.localeCompare(right.name, "de"))
    .map((entry) => ({
      name: entry.name,
      path: path.join(targetPath, entry.name),
    }));
}

async function readAppMeta(targetPath: string) {
  const metaPath = path.join(targetPath, ".workspace-hub.json");

  try {
    const raw = await readFile(metaPath, "utf8");
    return JSON.parse(raw) as AppMetaRecord;
  } catch {
    return null;
  }
}

export function getWorkspaceDirectoryPath(workspaceName: string) {
  assertSafeSegment(workspaceName, "workspaceName");
  return path.join(workspaceRoot(), workspaceName);
}

export function getStreamDirectoryPath(workspaceName: string, streamName: string) {
  assertSafeSegment(streamName, "streamName");
  return path.join(getWorkspaceDirectoryPath(workspaceName), "Streams", streamName);
}

export function getAppDirectoryPath(
  workspaceName: string,
  streamName: string,
  appName: string,
) {
  assertSafeSegment(appName, "appName");
  return path.join(getStreamDirectoryPath(workspaceName, streamName), "Apps", appName);
}

export async function ensureWorkspaceStructure(workspaceName: string) {
  await mkdir(path.join(getWorkspaceDirectoryPath(workspaceName), "Streams"), {
    recursive: true,
  });
}

export async function ensureStreamStructure(workspaceName: string, streamName: string) {
  await mkdir(path.join(getStreamDirectoryPath(workspaceName, streamName), "Apps"), {
    recursive: true,
  });
}

export async function ensureAppStructure({
  workspaceName,
  streamName,
  appName,
}: AppLocation) {
  await mkdir(getAppDirectoryPath(workspaceName, streamName, appName), {
    recursive: true,
  });
}

export async function moveAppDirectory({
  workspaceName,
  fromStreamName,
  toStreamName,
  appName,
}: {
  workspaceName: string;
  fromStreamName: string;
  toStreamName: string;
  appName: string;
}) {
  const source = getAppDirectoryPath(workspaceName, fromStreamName, appName);
  const destination = getAppDirectoryPath(workspaceName, toStreamName, appName);

  if (source === destination) {
    return;
  }

  await ensureStreamStructure(workspaceName, toStreamName);

  if (!(await directoryExists(source))) {
    await mkdir(destination, { recursive: true });
    return;
  }

  await rename(source, destination);
}

export async function writeAppMeta({
  workspaceName,
  streamName,
  appName,
  meta,
}: WriteAppMetaInput) {
  const appPath = getAppDirectoryPath(workspaceName, streamName, appName);
  await mkdir(appPath, { recursive: true });

  const nextMeta: AppMetaRecord = {
    name: meta.name,
    description: meta.description,
    status: meta.status,
    tags: meta.tags ?? [],
    lastUpdated: meta.lastUpdated,
  };

  await writeFile(
    path.join(appPath, ".workspace-hub.json"),
    JSON.stringify(nextMeta, null, 2),
    "utf8",
  );
}

export async function loadWorkspaceSnapshot(): Promise<WorkspaceFilesystemSnapshot> {
  const workspaces = await listDirectories(workspaceRoot());

  return {
    workspaces: await Promise.all(
      workspaces.map(async (workspaceEntry) => {
        const streamRoot = path.join(workspaceEntry.path, "Streams");
        const streams = await listDirectories(streamRoot);

        return {
          directoryName: workspaceEntry.name,
          name: workspaceEntry.name,
          description: DEFAULT_WORKSPACE_DESCRIPTION,
          streams: await Promise.all(
            streams.map(async (streamEntry) => {
              const appRoot = path.join(streamEntry.path, "Apps");
              const apps = await listDirectories(appRoot);

              return {
                directoryName: streamEntry.name,
                name: streamEntry.name,
                description: DEFAULT_STREAM_DESCRIPTION,
                apps: await Promise.all(
                  apps.map(async (appEntry) => {
                    const meta = await readAppMeta(appEntry.path);
                    const appStats = await stat(appEntry.path);
                    const metaLastUpdated = meta?.lastUpdated;
                    const lastUpdated = isValidDate(metaLastUpdated)
                      ? metaLastUpdated
                      : appStats.mtime.toISOString();

                    return {
                      directoryName: appEntry.name,
                      name: meta?.name?.trim() || toDisplayName(appEntry.name),
                      description:
                        meta?.description?.trim() || DEFAULT_APP_DESCRIPTION,
                      status: isValidStatus(meta?.status) ? meta.status : "Ideen",
                      tags: Array.isArray(meta?.tags)
                        ? meta.tags.filter(
                            (tag): tag is string =>
                              typeof tag === "string" && tag.trim().length > 0,
                          )
                        : [],
                      lastUpdated,
                    };
                  }),
                ),
              };
            }),
          ),
        };
      }),
    ),
  };
}
