import { NextRequest, NextResponse } from "next/server";

import { getAppRuntimeStatus } from "@/lib/app-runtime";

export const runtime = "nodejs";

async function readRequestBody(request: NextRequest) {
  try {
    return (await request.json()) as {
      workspaceName?: string;
      streamName?: string;
      appName?: string;
    };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await readRequestBody(request);

    if (!body) {
      return NextResponse.json(
        { ok: false, error: "Die Anfrage enthaelt kein gueltiges JSON." },
        { status: 400 },
      );
    }

    if (!body.workspaceName || !body.streamName || !body.appName) {
      return NextResponse.json(
        { ok: false, error: "Missing workspaceName, streamName or appName" },
        { status: 400 },
      );
    }

    const result = await getAppRuntimeStatus({
      workspaceName: body.workspaceName,
      streamName: body.streamName,
      appName: body.appName,
    });

    return NextResponse.json({
      ok: true,
      status: result.status,
      url: result.record?.url ?? null,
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
