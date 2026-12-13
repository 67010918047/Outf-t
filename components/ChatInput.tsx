"use client";
import { useRef } from "react";

export default function ChatInput({ to }: { to: number }) {
  const last = useRef(0);
  return (
    <input name="body" maxLength={1000} placeholder="Message..." autoComplete="off" required
      onInput={(e) => {
        if (!e.currentTarget.value || Date.now() - last.current < 2500) return;
        last.current = Date.now();
        fetch("/api/messages/typing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to }) }).catch(() => {});
      }} />
  );
}
