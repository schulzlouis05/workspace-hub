"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";

import {
  initialApps,
  initialStreams,
  initialWorkspaces,
} from "@/data/mock-data";
import { parseJsonResponse } from "@/lib/http";
import { createId, slugify } from "@/lib/utils";
import {
  AppItem,
  AppStatus,
  Stream,
  ToastNotice,
  Workspace,
  WorkspaceFilesystemSnapshot,
  WorkspaceStats,
} from "@/types/workspace-hub";

interface WorkspaceState {
  workspaces: Workspace[];
  streams: Stream[];
  apps: AppItem[];
  selectedAppId: string | null;
  activeStreamId: string | null;
}

type WorkspaceAction =
  | { type: "select-app"; appId: string | null }
  | { type: "set-active-stream"; streamId: string | null }
  | { type: "hydrate-filesystem"; snapshot: WorkspaceFilesystemSnapshot }
  | { type: "create-workspace"; workspace: Workspace }
  | { type: "create-stream"; stream: Stream }
  | { type: "create-app"; app: AppItem }
  | {
      type: "update-stream";
      streamId: string;
      updates: Pick<Stream, "name" | "description" | "tint">;
    }
  | {
      type: "update-app";
      appId: string;
      updates: Pick<AppItem, "name" | "description" | "status" | "tags" | "streamId">;
    }
  | {
      type: "move-app";
      payload: {
        appId: string;
        fromStreamId: string;
        toStreamId: string;
        sourceIndex: number;
        destinationIndex: number;
      };
    }
  | { type: "start-app"; appId: string };

interface CreateWorkspaceInput {
  name: string;
  description: string;
}

interface StreamInput {
  workspaceId: string;
  name: string;
  description: string;
  tint: Stream["tint"];
}

interface CreateAppInput {
  workspaceId: string;
  streamId: string;
  name: string;
  description: string;
  tags: string[];
  status: AppStatus;
}

interface UpdateAppInput {
  appId: string;
  name: string;
  description: string;
  tags: string[];
  status: AppStatus;
  streamId: string;
}

interface MoveAppInput {
  appId: string;
  fromStreamId: string;
  toStreamId: string;
  sourceIndex: number;
  destinationIndex: number;
}

interface WorkspaceHubContextValue extends WorkspaceState {
  selectedApp: AppItem | null;
  notices: ToastNotice[];
  setSelectedAppId: (appId: string | null) => void;
  setActiveStreamId: (streamId: string | null) => void;
  createWorkspace: (input: CreateWorkspaceInput) => string;
  createStream: (input: StreamInput) => void;
  createApp: (input: CreateAppInput) => void;
  updateApp: (input: UpdateAppInput) => void;
  updateStream: (
    streamId: string,
    updates: Pick<Stream, "name" | "description" | "tint">,
  ) => void;
  moveApp: (input: MoveAppInput) => void;
  startApp: (appId: string) => void;
  mockAction: (title: string, message: string) => void;
  dismissNotice: (noticeId: string) => void;
  getWorkspaceStats: (workspaceId: string) => WorkspaceStats;
}

const initialState: WorkspaceState = {
  workspaces: initialWorkspaces,
  streams: initialStreams,
  apps: initialApps,
  selectedAppId: null,
  activeStreamId: null,
};

const streamTints: Stream["tint"][] = [
  "violet",
  "cyan",
  "amber",
  "emerald",
  "rose",
  "slate",
];

const workspaceAccents: Workspace["accent"][] = ["cyan", "violet", "emerald", "amber"];

function sortApps(apps: AppItem[]) {
  return [...apps].sort((left, right) => {
    if (left.workspaceId !== right.workspaceId) {
      return left.workspaceId.localeCompare(right.workspaceId);
    }
    if (left.streamId !== right.streamId) {
      return left.streamId.localeCompare(right.streamId);
    }
    return left.position - right.position;
  });
}

function reorderApps(state: WorkspaceState, payload: MoveAppInput) {
  const activeApp = state.apps.find((app) => app.id === payload.appId);
  if (!activeApp) {
    return state.apps;
  }

  const sourceApps = sortApps(
    state.apps.filter((app) => app.streamId === payload.fromStreamId),
  );
  const destinationApps =
    payload.fromStreamId === payload.toStreamId
      ? sourceApps
      : sortApps(state.apps.filter((app) => app.streamId === payload.toStreamId));

  const movingItem = sourceApps[payload.sourceIndex];
  if (!movingItem) {
    return state.apps;
  }

  const nextUpdates = new Map<string, AppItem>();

  if (payload.fromStreamId === payload.toStreamId) {
    const reordered = [...sourceApps];
    reordered.splice(payload.sourceIndex, 1);
    reordered.splice(payload.destinationIndex, 0, movingItem);

    reordered.forEach((app, index) => {
      nextUpdates.set(app.id, {
        ...app,
        position: index,
      });
    });
  } else {
    const nextSource = sourceApps.filter((app) => app.id !== payload.appId);
    const nextDestination = [...destinationApps];
    const insertAt = Math.min(payload.destinationIndex, nextDestination.length);

    nextDestination.splice(insertAt, 0, {
      ...movingItem,
      streamId: payload.toStreamId,
    });

    nextSource.forEach((app, index) => {
      nextUpdates.set(app.id, {
        ...app,
        position: index,
      });
    });

    nextDestination.forEach((app, index) => {
      nextUpdates.set(app.id, {
        ...app,
        position: index,
      });
    });
  }

  return state.apps.map((app) => nextUpdates.get(app.id) ?? app);
}

function createWorkspaceId(directoryName: string) {
  return `workspace-${slugify(directoryName)}`;
}

function createStreamId(workspaceId: string, directoryName: string) {
  return `stream-${workspaceId}-${slugify(directoryName)}`;
}

function createAppId(workspaceId: string, streamId: string, directoryName: string) {
  return `app-${workspaceId}-${streamId}-${slugify(directoryName)}`;
}

function mergeFilesystemSnapshot(
  state: WorkspaceState,
  snapshot: WorkspaceFilesystemSnapshot,
): WorkspaceState {
  const workspaceByDirectory = new Map(
    state.workspaces.map((workspace) => [workspace.directoryName, workspace]),
  );
  const nextWorkspaces = [...state.workspaces];

  snapshot.workspaces.forEach((workspaceSnapshot, workspaceIndex) => {
    if (workspaceByDirectory.has(workspaceSnapshot.directoryName)) {
      return;
    }

    const workspace: Workspace = {
      id: createWorkspaceId(workspaceSnapshot.directoryName),
      name: workspaceSnapshot.name,
      description: workspaceSnapshot.description,
      accent: workspaceAccents[workspaceIndex % workspaceAccents.length],
      createdAt: new Date().toISOString(),
      directoryName: workspaceSnapshot.directoryName,
    };

    nextWorkspaces.push(workspace);
    workspaceByDirectory.set(workspace.directoryName, workspace);
  });

  const nextStreams = [...state.streams];
  const streamByKey = new Map(
    nextStreams.map((stream) => [`${stream.workspaceId}::${stream.directoryName}`, stream]),
  );

  snapshot.workspaces.forEach((workspaceSnapshot) => {
    const workspace = workspaceByDirectory.get(workspaceSnapshot.directoryName);
    if (!workspace) {
      return;
    }

    workspaceSnapshot.streams.forEach((streamSnapshot, streamIndex) => {
      const streamKey = `${workspace.id}::${streamSnapshot.directoryName}`;
      if (streamByKey.has(streamKey)) {
        return;
      }

      const stream: Stream = {
        id: createStreamId(workspace.id, streamSnapshot.directoryName),
        workspaceId: workspace.id,
        name: streamSnapshot.name,
        description: streamSnapshot.description,
        tint: streamTints[streamIndex % streamTints.length],
        position: nextStreams.filter((entry) => entry.workspaceId === workspace.id).length,
        directoryName: streamSnapshot.directoryName,
      };

      nextStreams.push(stream);
      streamByKey.set(streamKey, stream);
    });
  });

  const nextApps = [...state.apps];
  const appByKey = new Map(
    nextApps.map((app) => [`${app.streamId}::${app.directoryName}`, app]),
  );

  snapshot.workspaces.forEach((workspaceSnapshot) => {
    const workspace = workspaceByDirectory.get(workspaceSnapshot.directoryName);
    if (!workspace) {
      return;
    }

    workspaceSnapshot.streams.forEach((streamSnapshot) => {
      const stream = streamByKey.get(`${workspace.id}::${streamSnapshot.directoryName}`);
      if (!stream) {
        return;
      }

      streamSnapshot.apps.forEach((appSnapshot, appIndex) => {
        const appKey = `${stream.id}::${appSnapshot.directoryName}`;
        const existingApp = appByKey.get(appKey);

        if (existingApp) {
          Object.assign(existingApp, {
            name: appSnapshot.name,
            description: appSnapshot.description,
            status: appSnapshot.status,
            tags: appSnapshot.tags,
            lastUpdated: appSnapshot.lastUpdated,
          });
          return;
        }

        const app: AppItem = {
          id: createAppId(workspace.id, stream.id, appSnapshot.directoryName),
          workspaceId: workspace.id,
          streamId: stream.id,
          name: appSnapshot.name,
          description: appSnapshot.description,
          status: appSnapshot.status,
          tags: appSnapshot.tags,
          lastUpdated: appSnapshot.lastUpdated,
          position: appIndex,
          directoryName: appSnapshot.directoryName,
        };

        nextApps.push(app);
        appByKey.set(appKey, app);
      });
    });
  });

  return {
    ...state,
    workspaces: [...nextWorkspaces],
    streams: [...nextStreams],
    apps: [...nextApps],
    selectedAppId:
      state.selectedAppId && nextApps.some((app) => app.id === state.selectedAppId)
        ? state.selectedAppId
        : null,
    activeStreamId:
      state.activeStreamId && nextStreams.some((stream) => stream.id === state.activeStreamId)
        ? state.activeStreamId
        : null,
  };
}

function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case "select-app":
      return {
        ...state,
        selectedAppId: action.appId,
      };
    case "set-active-stream":
      return {
        ...state,
        activeStreamId: action.streamId,
      };
    case "hydrate-filesystem":
      return mergeFilesystemSnapshot(state, action.snapshot);
    case "create-workspace":
      return {
        ...state,
        workspaces: [...state.workspaces, action.workspace],
      };
    case "create-stream":
      return {
        ...state,
        streams: [...state.streams, action.stream],
      };
    case "create-app":
      return {
        ...state,
        apps: [...state.apps, action.app],
      };
    case "update-stream":
      return {
        ...state,
        streams: state.streams.map((stream) =>
          stream.id === action.streamId ? { ...stream, ...action.updates } : stream,
        ),
      };
    case "update-app":
      return {
        ...state,
        apps: state.apps.map((app) =>
          app.id === action.appId
            ? {
                ...app,
                ...action.updates,
                lastUpdated: new Date().toISOString(),
              }
            : app,
        ),
      };
    case "move-app":
      return {
        ...state,
        apps: reorderApps(state, action.payload),
      };
    case "start-app":
      return {
        ...state,
        apps: state.apps.map((app) =>
          app.id === action.appId
            ? {
                ...app,
                status: "Live",
                lastUpdated: new Date().toISOString(),
              }
            : app,
        ),
      };
    default:
      return state;
  }
}

const WorkspaceHubContext = createContext<WorkspaceHubContextValue | null>(null);

export function WorkspaceHubProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(workspaceReducer, initialState);
  const [notices, setNotices] = useState<ToastNotice[]>([]);

  const syncFilesystem = async (
    action:
      | "create-workspace"
      | "create-stream"
      | "create-app"
      | "move-app"
      | "upsert-app-meta",
    payload: Record<string, unknown>,
  ) => {
    try {
      await fetch("/api/filesystem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          ...payload,
        }),
      });
    } catch {
      // UI state remains local even if folder sync fails.
    }
  };

  useEffect(() => {
    let cancelled = false;

    const hydrateFromFilesystem = async () => {
      try {
        const response = await fetch("/api/workspace-data", {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const result = await parseJsonResponse<{
          ok?: boolean;
          snapshot?: WorkspaceFilesystemSnapshot;
        }>(response, "Die Workspace-Daten konnten nicht gelesen werden.");

        if (!cancelled && result.ok && result.snapshot) {
          dispatch({ type: "hydrate-filesystem", snapshot: result.snapshot });
        }
      } catch {
        // Ignore refresh errors to keep the hub responsive offline.
      }
    };

    void hydrateFromFilesystem();

    const onFocus = () => {
      void hydrateFromFilesystem();
    };

    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const pushNotice = (title: string, message: string) => {
    const id = createId("notice");
    setNotices((current) => [...current, { id, title, message }]);
    window.setTimeout(() => {
      setNotices((current) => current.filter((notice) => notice.id !== id));
    }, 3400);
  };

  const selectedApp =
    state.apps.find((app) => app.id === state.selectedAppId) ?? null;

  const setSelectedAppId = (appId: string | null) => {
    dispatch({ type: "select-app", appId });
  };

  const setActiveStreamId = (streamId: string | null) => {
    dispatch({ type: "set-active-stream", streamId });
  };

  const createWorkspace = ({ name, description }: CreateWorkspaceInput) => {
    const workspaceId = createId("workspace");
    const workspace: Workspace = {
      id: workspaceId,
      name,
      description,
      accent: workspaceAccents[state.workspaces.length % workspaceAccents.length],
      createdAt: new Date().toISOString(),
      directoryName: name,
    };

    dispatch({ type: "create-workspace", workspace });
    void syncFilesystem("create-workspace", {
      workspaceName: name,
    });
    pushNotice("Workspace erstellt", `${name} wurde angelegt.`);
    return workspaceId;
  };

  const createStream = ({ workspaceId, name, description, tint }: StreamInput) => {
    const positions = state.streams
      .filter((stream) => stream.workspaceId === workspaceId)
      .map((stream) => stream.position);

    const stream: Stream = {
      id: createId("stream"),
      workspaceId,
      name,
      description,
      tint,
      position: positions.length ? Math.max(...positions) + 1 : 0,
      directoryName: name,
    };

    dispatch({ type: "create-stream", stream });
    dispatch({ type: "set-active-stream", streamId: stream.id });
    const workspace = state.workspaces.find((entry) => entry.id === workspaceId);
    if (workspace) {
      void syncFilesystem("create-stream", {
        workspaceName: workspace.directoryName,
        streamName: stream.directoryName,
      });
    }
    pushNotice("Stream hinzugefuegt", `${name} wurde gespeichert.`);
  };

  const createApp = ({
    workspaceId,
    streamId,
    name,
    description,
    tags,
    status,
  }: CreateAppInput) => {
    const positions = state.apps
      .filter((app) => app.streamId === streamId)
      .map((app) => app.position);

    const app: AppItem = {
      id: createId("app"),
      workspaceId,
      streamId,
      name,
      description,
      tags,
      status,
      lastUpdated: new Date().toISOString(),
      position: positions.length ? Math.max(...positions) + 1 : 0,
      directoryName: name,
    };

    dispatch({
      type: "create-app",
      app,
    });

    const workspace = state.workspaces.find((entry) => entry.id === workspaceId);
    const stream = state.streams.find((entry) => entry.id === streamId);
    if (workspace && stream) {
      void syncFilesystem("create-app", {
        workspaceName: workspace.directoryName,
        streamName: stream.directoryName,
        appName: app.directoryName,
        meta: {
          name,
          description,
          status,
          tags,
          lastUpdated: app.lastUpdated,
        },
      });
    }

    pushNotice("App erstellt", `${name} wurde gespeichert.`);
  };

  const updateApp = ({
    appId,
    name,
    description,
    tags,
    status,
    streamId,
  }: UpdateAppInput) => {
    const currentApp = state.apps.find((entry) => entry.id === appId);

    dispatch({
      type: "update-app",
      appId,
      updates: {
        name,
        description,
        tags,
        status,
        streamId,
      },
    });

    const nextStream = state.streams.find((entry) => entry.id === streamId);
    const previousStream = currentApp
      ? state.streams.find((entry) => entry.id === currentApp.streamId)
      : null;
    const workspace = currentApp
      ? state.workspaces.find((entry) => entry.id === currentApp.workspaceId)
      : null;

    if (workspace && currentApp && previousStream && nextStream) {
      if (previousStream.id !== nextStream.id) {
        void syncFilesystem("move-app", {
          workspaceName: workspace.directoryName,
          streamName: previousStream.directoryName,
          nextStreamName: nextStream.directoryName,
          appName: currentApp.directoryName,
        });
      }

      void syncFilesystem("upsert-app-meta", {
        workspaceName: workspace.directoryName,
        streamName: nextStream.directoryName,
        appName: currentApp.directoryName,
        meta: {
          name,
          description,
          status,
          tags,
          lastUpdated: new Date().toISOString(),
        },
      });
    }

    pushNotice("App aktualisiert", `${name} wurde gespeichert.`);
  };

  const updateStream = (
    streamId: string,
    updates: Pick<Stream, "name" | "description" | "tint">,
  ) => {
    dispatch({ type: "update-stream", streamId, updates });
    pushNotice("Stream aktualisiert", `${updates.name} wurde gespeichert.`);
  };

  const moveApp = (input: MoveAppInput) => {
    dispatch({ type: "move-app", payload: input });
  };

  const startApp = (appId: string) => {
    const app = state.apps.find((entry) => entry.id === appId);
    const workspace = app
      ? state.workspaces.find((entry) => entry.id === app.workspaceId)
      : null;
    const stream = app ? state.streams.find((entry) => entry.id === app.streamId) : null;

    dispatch({ type: "start-app", appId });

    if (workspace && stream && app) {
      void syncFilesystem("upsert-app-meta", {
        workspaceName: workspace.directoryName,
        streamName: stream.directoryName,
        appName: app.directoryName,
        meta: {
          name: app.name,
          description: app.description,
          status: "Live",
          tags: app.tags,
          lastUpdated: new Date().toISOString(),
        },
      });
    }

    pushNotice("App gestartet", `${app?.name ?? "Die App"} steht jetzt auf Live.`);
  };

  const mockAction = (title: string, message: string) => {
    pushNotice(title, message);
  };

  const dismissNotice = (noticeId: string) => {
    setNotices((current) => current.filter((notice) => notice.id !== noticeId));
  };

  const getWorkspaceStats = (workspaceId: string) => {
    const workspaceApps = state.apps.filter((app) => app.workspaceId === workspaceId);

    return {
      totalApps: workspaceApps.length,
      liveApps: workspaceApps.filter((app) => app.status === "Live").length,
      inProgressApps: workspaceApps.filter((app) => app.status === "In Arbeit").length,
      ideaApps: workspaceApps.filter((app) => app.status === "Ideen").length,
    };
  };

  const value: WorkspaceHubContextValue = {
    ...state,
    selectedApp,
    notices,
    setSelectedAppId,
    setActiveStreamId,
    createWorkspace,
    createStream,
    createApp,
    updateApp,
    updateStream,
    moveApp,
    startApp,
    mockAction,
    dismissNotice,
    getWorkspaceStats,
  };

  return (
    <WorkspaceHubContext.Provider value={value}>
      {children}
    </WorkspaceHubContext.Provider>
  );
}

export function useWorkspaceHub() {
  const context = useContext(WorkspaceHubContext);

  if (!context) {
    throw new Error("useWorkspaceHub must be used inside WorkspaceHubProvider");
  }

  return context;
}
