import { NextRequest, NextResponse } from "next/server";
import {
  ensureAppStructure,
  ensureStreamStructure,
  ensureWorkspaceStructure,
  moveAppDirectory,
  writeAppMeta,
} from "@/lib/workspace-filesystem";

export const runtime = "nodejs";

interface AppMetaPayload {
  name?: string;
  description?: string;
  status?: "Ideen" | "In Arbeit" | "Live";
  tags?: string[];
  lastUpdated?: string;
}

async function readRequestBody(request: NextRequest) {
  try {
    return (await request.json()) as {
      action?:
        | "create-workspace"
        | "create-stream"
        | "create-app"
        | "move-app"
        | "upsert-app-meta";
      workspaceName?: string;
      streamName?: string;
      nextStreamName?: string;
      appName?: string;
      meta?: AppMetaPayload;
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

    if (!body.action || !body.workspaceName) {
      return NextResponse.json({ ok: false, error: "Missing payload" }, { status: 400 });
    }

    if (body.action === "create-workspace") {
      await ensureWorkspaceStructure(body.workspaceName);

      return NextResponse.json({ ok: true });
    }

    if (body.action === "create-stream") {
      if (!body.streamName) {
        return NextResponse.json({ ok: false, error: "Missing streamName" }, { status: 400 });
      }

      await ensureStreamStructure(body.workspaceName, body.streamName);

      return NextResponse.json({ ok: true });
    }

    if (body.action === "create-app") {
      if (!body.streamName || !body.appName) {
        return NextResponse.json({ ok: false, error: "Missing streamName or appName" }, { status: 400 });
      }

      await ensureAppStructure({
        workspaceName: body.workspaceName,
        streamName: body.streamName,
        appName: body.appName,
      });

      if (body.meta) {
        await writeAppMeta({
          workspaceName: body.workspaceName,
          streamName: body.streamName,
          appName: body.appName,
          meta: body.meta,
        });
      }

      return NextResponse.json({ ok: true });
    }

    if (body.action === "move-app") {
      if (!body.streamName || !body.nextStreamName || !body.appName) {
        return NextResponse.json(
          { ok: false, error: "Missing streamName, nextStreamName or appName" },
          { status: 400 },
        );
      }

      await moveAppDirectory({
        workspaceName: body.workspaceName,
        fromStreamName: body.streamName,
        toStreamName: body.nextStreamName,
        appName: body.appName,
      });

      return NextResponse.json({ ok: true });
    }

    if (body.action === "upsert-app-meta") {
      if (!body.streamName || !body.appName || !body.meta) {
        return NextResponse.json(
          { ok: false, error: "Missing streamName, appName or meta" },
          { status: 400 },
        );
      }

      await writeAppMeta({
        workspaceName: body.workspaceName,
        streamName: body.streamName,
        appName: body.appName,
        meta: body.meta,
      });

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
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
