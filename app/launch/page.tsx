import { AppLauncher } from "@/components/apps/app-launcher";

interface LaunchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LaunchPage({ searchParams }: LaunchPageProps) {
  const params = await searchParams;

  const workspaceId = firstValue(params.workspaceId) || "";
  const workspaceName = firstValue(params.workspaceName) || "Workspace";
  const workspaceDirectoryName =
    firstValue(params.workspaceDirectoryName) || workspaceName;
  const streamName = firstValue(params.streamName) || "Stream";
  const streamDirectoryName = firstValue(params.streamDirectoryName) || streamName;
  const appName = firstValue(params.appName) || "App";
  const appDirectoryName = firstValue(params.appDirectoryName) || appName;

  return (
    <AppLauncher
      appDirectoryName={appDirectoryName}
      appName={appName}
      streamDirectoryName={streamDirectoryName}
      streamName={streamName}
      workspaceDirectoryName={workspaceDirectoryName}
      workspaceId={workspaceId}
      workspaceName={workspaceName}
    />
  );
}
