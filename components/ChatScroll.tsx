"use client";
import { useEffect, useRef } from "react";

export default function ChatScroll({ count, children }: { count: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight }); }, [count]);
  return <div className="dm-msgs" ref={ref}>{children}</div>;
}
