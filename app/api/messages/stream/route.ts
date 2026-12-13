import { currentUser } from "@/lib/auth";
import { subscribe } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await currentUser();
  if (!me) return new Response(null, { status: 401 });
  const enc = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const send = (s: string) => {
        if (closed) return;
        try { controller.enqueue(enc.encode(s)); } catch { cleanup(); }
      };
      send("retry: 3000\n\n");
      const unsub = subscribe(me.id, (d) => send(`event: message\ndata: ${d}\n\n`));
      const ping = setInterval(() => send(": ping\n\n"), 25000);
      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(ping);
        unsub();
        try { controller.close(); } catch {}
      };
      req.signal.addEventListener("abort", cleanup);
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" },
  });
}
