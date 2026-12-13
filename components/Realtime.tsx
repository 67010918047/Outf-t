"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// เชื่อมต่อ SSE ตลอดที่ล็อกอินอยู่ เพื่ออัปเดตเลขแจ้งเตือนและห้องแชตทันที
export default function Realtime() {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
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
    if (!path.startsWith("/messages")) return;
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 30000);
    return () => clearInterval(t);
  }, [path, router]);
  return null;
}
