import { AppItem, Stream, Workspace } from "@/types/workspace-hub";

const now = Date.now();

function isoFromHours(hoursAgo: number) {
  return new Date(now - hoursAgo * 60 * 60 * 1000).toISOString();
}

export const initialWorkspaces: Workspace[] = [
  {
    id: "louis-workspace",
    name: "Louis Workspace",
    description: "Persoenlicher Workspace.",
    accent: "cyan",
    createdAt: isoFromHours(12),
    directoryName: "Louis Workspace",
  },
  {
    id: "out-of-the-blue",
    name: "Out of the blue",
    description: "Firmen-Workspace.",
    accent: "emerald",
    createdAt: isoFromHours(20),
    directoryName: "Out of the blue",
  },
];

export const initialStreams: Stream[] = [
  {
    id: "louis-workspace-games",
    workspaceId: "louis-workspace",
    name: "Games",
    description: "Leerer Stream fuer neue Game-Projekte.",
    tint: "cyan",
    position: 0,
    directoryName: "Games",
  },
  {
    id: "out-of-the-blue-marketing",
    workspaceId: "out-of-the-blue",
    name: "Marketing",
    description: "Leerer Stream.",
    tint: "violet",
    position: 0,
    directoryName: "Marketing",
  },
  {
    id: "out-of-the-blue-vertrieb",
    workspaceId: "out-of-the-blue",
    name: "Vertrieb",
    description: "Leerer Stream.",
    tint: "cyan",
    position: 1,
    directoryName: "Vertrieb",
  },
  {
    id: "out-of-the-blue-einkauf",
    workspaceId: "out-of-the-blue",
    name: "Einkauf",
    description: "Leerer Stream.",
    tint: "amber",
    position: 2,
    directoryName: "Einkauf",
  },
  {
    id: "out-of-the-blue-compliance",
    workspaceId: "out-of-the-blue",
    name: "Compliance",
    description: "Leerer Stream.",
    tint: "rose",
    position: 3,
    directoryName: "Compliance",
  },
  {
    id: "out-of-the-blue-buchhaltug",
    workspaceId: "out-of-the-blue",
    name: "Buchhaltug",
    description: "Leerer Stream.",
    tint: "emerald",
    position: 4,
    directoryName: "Buchhaltug",
  },
];

export const initialApps: AppItem[] = [];
