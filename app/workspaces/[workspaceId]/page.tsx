import { WorkspaceBoard } from "@/components/workspaces/workspace-board";

interface WorkspacePageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function WorkspacePage({ params }: WorkspacePageProps) {
  const { workspaceId } = await params;

  return <WorkspaceBoard workspaceId={workspaceId} />;
}
