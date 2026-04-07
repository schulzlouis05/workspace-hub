import { NextResponse } from "next/server";

import { loadWorkspaceSnapshot } from "@/lib/workspace-filesystem";

export const runtime = "nodejs";

export async function GET() {
  try {
    const snapshot = await loadWorkspaceSnapshot();

    return NextResponse.json({
      ok: true,
      snapshot,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
