import { NextRequest, NextResponse } from "next/server";
import { getAuthSession, isClerkConfigured } from "@/lib/auth";
import {
  activityBus,
  ActivityStreamItem,
  getRecentActivities,
} from "@/lib/activityStream";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (isClerkConfigured() && !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const effectiveRole = role || "admin";
  if (effectiveRole !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const initialActivities = await getRecentActivities(20);
  const encoder = new TextEncoder();

  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      const sendChunk = (payload: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(payload));
        } catch {
          cleanup();
        }
      };

      const onActivity = (item: ActivityStreamItem) => {
        sendChunk(`event: activity\ndata: ${JSON.stringify(item)}\n\n`);
      };

      const keepAlive = setInterval(() => {
        sendChunk(`: keepalive ${Date.now()}\n\n`);
      }, 25000);

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(keepAlive);
        activityBus.off("activity", onActivity);
        try {
          controller.close();
        } catch {
          // Stream may already be closed by client abort
        }
      };

      activityBus.on("activity", onActivity);
      req.signal.addEventListener("abort", cleanup);

      sendChunk(`retry: 3000\n`);
      sendChunk(`event: init\ndata: ${JSON.stringify(initialActivities)}\n\n`);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
