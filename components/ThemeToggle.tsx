"use client";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
);

export default function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.cookie = `theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
  }
  return (
    <button type="button" className="side-logout" onClick={toggle} aria-label="สลับโหมดสว่าง/มืด">
      <span className="when-dark"><Icon d="M12 8a4 4 0 100 8 4 4 0 000-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></span>
      <span className="when-light"><Icon d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" /></span>
      <span className="when-dark">โหมดสว่าง</span>
      <span className="when-light">โหมดมืด</span>
    </button>
  );
}
