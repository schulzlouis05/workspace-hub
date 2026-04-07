import net from "net";
import path from "path";
import { spawn } from "child_process";
import { openSync } from "fs";
import { readFile } from "fs/promises";

import {
  getAppUrlEnvVarName,
  isLocalAppRuntimeEnabled,
  resolveConfiguredAppUrl,
  resolveExternalAppProjectPath,
} from "@/lib/local-app-registry";
import { getAppDirectoryPath } from "@/lib/workspace-filesystem";

export interface RunningAppRecord {
  appPath: string;
  errorLogPath: string;
  healthUrl: string;
  logPath: string;
  pid: number | null;
  port: number | null;
  startedAt: string;
  url: string;
}

declare global {
  var __workspaceHubRunningApps:
    | Map<string, RunningAppRecord>
    | undefined;
}

function getRunningAppsStore() {
  if (!global.__workspaceHubRunningApps) {
    global.__workspaceHubRunningApps = new Map();
  }

  return global.__workspaceHubRunningApps;
}

async function readPackageJson(appPath: string) {
  const packagePath = path.join(appPath, "package.json");
  const raw = await readFile(packagePath, "utf8");

  return JSON.parse(raw) as {
    scripts?: Record<string, string>;
  };
}

async function resolveAppPath(input: {
  workspaceName: string;
  streamName: string;
  appName: string;
}) {
  const externalProjectPath = resolveExternalAppProjectPath(input.appName);

  if (externalProjectPath) {
    try {
      await readPackageJson(externalProjectPath);
      return externalProjectPath;
    } catch {
      // Fall back to the workspace metadata path if the extracted project is not ready.
    }
  }

  return getAppDirectoryPath(
    input.workspaceName,
    input.streamName,
    input.appName,
  );
}

function isPortAvailable(port: number) {
  return new Promise<boolean>((resolve) => {
    const server = net.createServer();

    server.once("error", () => {
      resolve(false);
    });

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, "127.0.0.1");
  });
}

async function findAvailablePort(startPort: number) {
  for (let port = startPort; port < startPort + 200; port += 1) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }

  throw new Error("No free port available.");
}

export async function waitForUrl(url: string, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, {
        cache: "no-store",
      });

      if (response.ok) {
        return true;
      }
    } catch {
      // Keep polling until the timeout is reached.
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  return false;
}

function getDevServerSpawnCommand(port: number) {
  if (process.platform === "win32") {
    return {
      command: "cmd.exe",
      args: [
        "/c",
        "npm.cmd",
        "run",
        "dev",
        "--",
        "--hostname",
        "0.0.0.0",
        "--port",
        String(port),
      ],
    };
  }

  return {
    command: "npm",
    args: [
      "run",
      "dev",
      "--",
      "--hostname",
      "0.0.0.0",
      "--port",
      String(port),
    ],
  };
}

async function startDetachedDevServer(
  appPath: string,
  port: number,
  logPath: string,
  errorLogPath: string,
) {
  const stdout = openSync(logPath, "a");
  const stderr = openSync(errorLogPath, "a");
  const spawnCommand = getDevServerSpawnCommand(port);

  const child = spawn(
    spawnCommand.command,
    spawnCommand.args,
    {
      cwd: appPath,
      detached: true,
      stdio: ["ignore", stdout, stderr],
      windowsHide: true,
    },
  );

  child.unref();

  return child.pid ?? null;
}

function stopProcess(pid: number | null) {
  if (!pid) {
    return;
  }

  try {
    process.kill(pid);
  } catch {
    // Ignore already-closed processes.
  }
}

function createRecord(appPath: string, port: number): RunningAppRecord {
  return {
    appPath,
    errorLogPath: path.join(appPath, ".workspace-hub-dev-error.log"),
    healthUrl: `http://127.0.0.1:${port}`,
    logPath: path.join(appPath, ".workspace-hub-dev.log"),
    pid: null,
    port,
    startedAt: new Date().toISOString(),
    url: `http://localhost:${port}`,
  };
}

function createExternalRecord(appName: string, url: string): RunningAppRecord {
  const parsedUrl = new URL(url);
  const isHttps = parsedUrl.protocol === "https:";

  return {
    appPath: `external:${appName}`,
    errorLogPath: "",
    healthUrl: url,
    logPath: "",
    pid: null,
    port: parsedUrl.port ? Number(parsedUrl.port) : isHttps ? 443 : 80,
    startedAt: new Date().toISOString(),
    url,
  };
}

export async function getAppRuntimeStatus(input: {
  workspaceName: string;
  streamName: string;
  appName: string;
}) {
  const configuredAppUrl = resolveConfiguredAppUrl(input.appName);

  if (configuredAppUrl) {
    const record = createExternalRecord(input.appName, configuredAppUrl);
    const isHealthy = await waitForUrl(record.healthUrl, 2500);

    return {
      record,
      status: isHealthy ? ("running" as const) : ("offline" as const),
    };
  }

  const appPath = await resolveAppPath(input);
  const runningApp = getRunningAppsStore().get(appPath);

  if (!runningApp) {
    return {
      record: null,
      status: "not-started" as const,
    };
  }

  const isHealthy = await waitForUrl(runningApp.healthUrl, 1500);

  return {
    record: runningApp,
    status: isHealthy ? ("running" as const) : ("offline" as const),
  };
}

export async function ensureAppRunning(input: {
  workspaceName: string;
  streamName: string;
  appName: string;
}) {
  const configuredAppUrl = resolveConfiguredAppUrl(input.appName);

  if (configuredAppUrl) {
    const record = createExternalRecord(input.appName, configuredAppUrl);
    const isHealthy = await waitForUrl(record.healthUrl, 8000);

    if (!isHealthy) {
      throw new Error(
        `Die konfigurierte Produktions-URL fuer "${input.appName}" ist aktuell nicht erreichbar: ${configuredAppUrl}`,
      );
    }

    return record;
  }

  if (!isLocalAppRuntimeEnabled()) {
    throw new Error(
      `Fuer "${input.appName}" ist keine Produktions-URL konfiguriert. Setze ${getAppUrlEnvVarName(input.appName)} oder aktiviere WORKSPACE_HUB_ALLOW_LOCAL_APP_RUNTIME fuer lokale Entwicklung.`,
    );
  }

  const appPath = await resolveAppPath(input);
  const packageJson = await readPackageJson(appPath);

  if (!packageJson.scripts?.dev) {
    throw new Error("The app does not provide an npm dev script.");
  }

  const runningApps = getRunningAppsStore();
  const existingApp = runningApps.get(appPath);

  if (existingApp) {
    const isHealthy = await waitForUrl(existingApp.healthUrl, 1500);
    if (isHealthy) {
      return existingApp;
    }

    stopProcess(existingApp.pid);
    runningApps.delete(appPath);
  }

  const port = await findAvailablePort(3100);
  const nextRecord = createRecord(appPath, port);

  nextRecord.pid = await startDetachedDevServer(
    appPath,
    port,
    nextRecord.logPath,
    nextRecord.errorLogPath,
  );

  const started = await waitForUrl(nextRecord.healthUrl, 60000);

  if (!started) {
    stopProcess(nextRecord.pid);
    throw new Error(
      `The app dev server did not respond in time. Check ${nextRecord.errorLogPath}.`,
    );
  }

  runningApps.set(appPath, nextRecord);
  return nextRecord;
}
