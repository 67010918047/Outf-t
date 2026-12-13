"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// รีเฟรชข้อมูลทุก 5 วินาทีเพื่อให้ข้อความใหม่เข้ามา (ยังไม่ใช่เรียลไทม์เต็มรูปแบบ)
export default function Poller() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 5000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
