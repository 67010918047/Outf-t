"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>
);

// แถบเมนูล่างสำหรับมือถือ (แสดงเฉพาะจอเล็ก ดู mobile.css)
export default function MobileTabs({ loggedIn, unreadMessages }: { loggedIn: boolean; unreadMessages: number }) {
  const path = usePathname();
  if (!loggedIn || ["/login", "/register", "/forgot", "/reset"].includes(path)) return null;
  const cur = (ok: boolean) => (ok ? "page" : undefined);
  return (
    <nav className="m-tabs" aria-label="เมนูหลัก">
      <Link href="/" aria-current={cur(path === "/")}><Icon d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" />Home</Link>
      <Link href="/wishlist" aria-current={cur(path.startsWith("/wishlist"))}><Icon d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z" />Wishlist</Link>
      <Link href="/upload" className="m-post" aria-label="โพสต์ลุค" aria-current={cur(path.startsWith("/upload"))}><Icon d="M12 5v14M5 12h14" /></Link>
      <Link href="/messages" aria-current={cur(path.startsWith("/messages"))}>
        <Icon d="M4 5h16v11H9l-5 4z" />Messages
        {unreadMessages > 0 && <b>{unreadMessages > 99 ? "99+" : unreadMessages}</b>}
      </Link>
      <Link href="/profile" aria-current={cur(path.startsWith("/profile") || path.startsWith("/u/"))}><Icon d="M12 4a4 4 0 100 8 4 4 0 000-8M4 21c0-4 4-6 8-6s8 2 8 6" />Profile</Link>
    </nav>
  );
}
