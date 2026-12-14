"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// NEXT_PUBLIC_REALTIME=poll (ใช้บน Vercel): ไม่ใช้ SSE แต่รีเฟรชข้อมูลเป็นระยะ
const POLL = process.env.NEXT_PUBLIC_REALTIME === "poll";

export default function Realtime() {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (POLL) return;
    const es = new EventSource("/api/messages/stream");
    es.addEventListener("message", (e) => {
      let d: { type?: string; from?: string } | undefined;
      try { d = JSON.parse((e as MessageEvent).data); } catch {}
      window.dispatchEvent(new CustomEvent("dm-event", { detail: d }));
      if (d?.type !== "typing") router.refresh();
    });
    return () => es.close();
  }, [router]);
  useEffect(() => {
    const inChat = path.startsWith("/messages");
    if (!POLL && !inChat) return;
    const ms = POLL ? (inChat ? 8000 : 30000) : 30000;
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, ms);
    return () => clearInterval(t);
  }, [path, router]);
  return null;
}
