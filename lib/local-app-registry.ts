import path from "path";

const APP_DIRECTORY_MAP: Record<string, string> = {
  "artikel keyword und tag generator": "keywords",
  "magic matcher": "matcher",
  "newsletter builder": "newsletter_builder",
};

function normalizeAppName(value: string) {
  return value.trim().toLowerCase();
}

function toAppEnvKey(value: string) {
  return normalizeAppName(value)
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toUpperCase();
}

function normalizeUrl(value: string | undefined) {
  const raw = value?.trim();

  if (!raw) {
    return null;
  }

  try {
    const parsed = new URL(raw);
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function resolveExternalAppProjectPath(appName: string) {
  const targetDirectory = APP_DIRECTORY_MAP[normalizeAppName(appName)];

  if (!targetDirectory) {
    return null;
  }

  return path.resolve(process.cwd(), "..", targetDirectory);
}

export function getAppUrlEnvVarName(appName: string) {
  return `WORKSPACE_HUB_APP_URL_${toAppEnvKey(appName)}`;
}

export function resolveConfiguredAppUrl(appName: string) {
  return normalizeUrl(process.env[getAppUrlEnvVarName(appName)]);
}

export function isLocalAppRuntimeEnabled() {
  const configuredValue = process.env.WORKSPACE_HUB_ALLOW_LOCAL_APP_RUNTIME
    ?.trim()
    .toLowerCase();

  if (configuredValue === "true") {
    return true;
  }

  if (configuredValue === "false") {
    return false;
  }

  return process.env.NODE_ENV !== "production";
}
