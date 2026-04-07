export type WorkspaceAccent = "cyan" | "emerald" | "amber" | "violet";
export type StreamTint = "slate" | "violet" | "cyan" | "amber" | "emerald" | "rose";
export type AppStatus = "Ideen" | "In Arbeit" | "Live";

export interface Workspace {
  id: string;
  name: string;
  description: string;
  accent: WorkspaceAccent;
  createdAt: string;
  directoryName: string;
}

export interface Stream {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  tint: StreamTint;
  position: number;
  directoryName: string;
}

export interface AppItem {
  id: string;
  workspaceId: string;
  streamId: string;
  name: string;
  description: string;
  status: AppStatus;
  tags: string[];
  lastUpdated: string;
  position: number;
  directoryName: string;
}

export interface ToastNotice {
  id: string;
  title: string;
  message: string;
}

export interface WorkspaceStats {
  totalApps: number;
  liveApps: number;
  inProgressApps: number;
  ideaApps: number;
}

export interface FilesystemAppSnapshot {
  directoryName: string;
  name: string;
  description: string;
  status: AppStatus;
  tags: string[];
  lastUpdated: string;
}

export interface FilesystemStreamSnapshot {
  directoryName: string;
  name: string;
  description: string;
  apps: FilesystemAppSnapshot[];
}

export interface FilesystemWorkspaceSnapshot {
  directoryName: string;
  name: string;
  description: string;
  streams: FilesystemStreamSnapshot[];
}

export interface WorkspaceFilesystemSnapshot {
  workspaces: FilesystemWorkspaceSnapshot[];
}
