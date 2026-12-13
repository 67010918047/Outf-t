"use client";
import { useEffect, useState } from "react";

export default function TypingIndicator({ from }: { from: string }) {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d?.from !== from) return;
      clearTimeout(timer);
      if (d.type === "typing") { setTyping(true); timer = setTimeout(() => setTyping(false), 4000); }
      else setTyping(false);
    };
    window.addEventListener("dm-event", on);
    return () => { window.removeEventListener("dm-event", on); clearTimeout(timer); };
  }, [from]);
  if (!typing) return null;
  return <p className="typing" aria-live="polite">{from} กำลังพิมพ์<i>.</i><i>.</i><i>.</i></p>;
}
