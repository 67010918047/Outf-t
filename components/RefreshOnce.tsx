"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// รีเฟรชหนึ่งครั้งหลังเปิดแชตที่มีข้อความค้างอ่าน เพื่อให้เลขบนเมนูลดลง
export default function RefreshOnce() {
  const router = useRouter();
  useEffect(() => { router.refresh(); }, [router]);
  return null;
}
