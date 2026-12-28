import { NextResponse } from "next/server";
import { subscribeSiteUpdates, type RealtimeSiteEvent } from "@/lib/realtime";
import { getClientFingerprint, hashRateLimitKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_GLOBAL_STREAMS = 200;
const MAX_STREAMS_PER_CLIENT = 8;

const globalStreamState = globalThis as unknown as {
  __mitzukiSseTotal?: number;
  __mitzukiSsePerClient?: Map<string, number>;
};

function getCounters() {
  if (typeof globalStreamState.__mitzukiSseTotal !== "number") {
    globalStreamState.__mitzukiSseTotal = 0;
  }
  if (!globalStreamState.__mitzukiSsePerClient) {
    globalStreamState.__mitzukiSsePerClient = new Map();
  }
  return {
    getTotal: () => globalStreamState.__mitzukiSseTotal ?? 0,
    setTotal: (n: number) => {
      globalStreamState.__mitzukiSseTotal = Math.max(0, n);
    },
    perClient: globalStreamState.__mitzukiSsePerClient,
  };
}

export async function GET(req: Request) {
  if (req.signal.aborted) {
    return new Response(null, { status: 499 });
  }

  const counters = getCounters();
  const fingerprint = getClientFingerprint(req.headers);
  const clientKey = hashRateLimitKey("sse_stream", fingerprint);
  const currentForClient = counters.perClient.get(clientKey) ?? 0;

  if (
    counters.getTotal() >= MAX_GLOBAL_STREAMS ||
    currentForClient >= MAX_STREAMS_PER_CLIENT
  ) {
    return NextResponse.json(
      { error: "Too many live connections. Falling back to standard refresh." },
      { status: 429 }
    );
  }

  counters.setTotal(counters.getTotal() + 1);
  counters.perClient.set(clientKey, currentForClient + 1);

  const encoder = new TextEncoder();
  let cleaned = false;
  let cleanupFn: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      let heartbeat: ReturnType<typeof setInterval> | null = null;
      let unsubscribe: (() => void) | null = null;

      cleanupFn = () => {
        if (cleaned) return;
        cleaned = true;

        if (heartbeat) {
          clearInterval(heartbeat);
          heartbeat = null;
        }
        if (unsubscribe) {
          unsubscribe();
          unsubscribe = null;
        }

        const latest = getCounters();
        latest.setTotal(latest.getTotal() - 1);
        const remaining = (latest.perClient.get(clientKey) ?? 1) - 1;
        if (remaining <= 0) {
          latest.perClient.delete(clientKey);
        } else {
          latest.perClient.set(clientKey, remaining);
        }

        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      const send = (chunk: string) => {
        if (cleaned) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanupFn?.();
        }
      };

      // Confirm live connection immediately
      send(
        `event: connected\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`
      );

      unsubscribe = subscribeSiteUpdates((event: RealtimeSiteEvent) => {
        send(`event: update\ndata: ${JSON.stringify(event)}\n\n`);
      });

      heartbeat = setInterval(() => {
        send(`: ping ${Date.now()}\n\n`);
      }, 25000);

      req.signal.addEventListener("abort", () => cleanupFn?.(), { once: true });
    },
    cancel() {
      cleanupFn?.();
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
