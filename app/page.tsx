import { LiveAppLauncher } from "@/components/hub/live-app-launcher";
import { getLiveWorkspaceGroups } from "@/lib/live-app-discovery";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const workspaces = await getLiveWorkspaceGroups();

  return <LiveAppLauncher workspaces={workspaces} />;
}
