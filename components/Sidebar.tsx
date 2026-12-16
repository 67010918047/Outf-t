"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const ITEMS: [string, string, string][] = [
  ["Home", "/", "M3 11l9-8 9 8v10h-6v-6H9v6H3z"],
  ["Explore", "/explore", "M12 3a9 9 0 100 18 9 9 0 000-18zM9 15l2-6 6-2-2 6z"],
  ["Live", "/live", "M12 10a2 2 0 100 4 2 2 0 000-4M7 7a7 7 0 000 10M17 7a7 7 0 010 10"],
  ["Marketplace", "/marketplace", "M5 8h14l-1 12H6zM9 8a3 3 0 016 0"],
  ["My Wardrobe", "/wardrobe", "M12 6a2 2 0 10-2-2M12 8v2l9 6H3l9-6"],
  ["Outfit Planner", "/planner", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"],
  ["Outfit Battle", "/battle", "M8 4h8v6a4 4 0 01-8 0zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 14v4M8 20h8"],
  ["Messages", "/messages", "M4 5h16v11H9l-5 4z"],
  ["Wishlist", "/wishlist", "M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"],
  ["Premium", "/premium", "M3 8l4 4 5-7 5 7 4-4-2 11H5z"],
  ["Profile", "/profile", "M12 4a4 4 0 100 8 4 4 0 000-8M4 21c0-4 4-6 8-6s8 2 8 6"],
];

export default function Sidebar({ loggedIn, logout, unreadMessages }: { loggedIn: boolean; logout: () => Promise<void>; unreadMessages: number }) {
  const path = usePathname();
  // ปิดลิ้นชักเมนูบนมือถือเมื่อเปลี่ยนหน้า
  useEffect(() => {
    const t = document.getElementById("nav-toggle") as HTMLInputElement | null;
    if (t) t.checked = false;
  }, [path]);
  if (["/login", "/register", "/forgot", "/reset"].includes(path)) return null;
  return (
    <aside className="side">
      <Link href="/" aria-label="outf!t หน้าแรก" style={{ margin: "0 0 6px 6px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="outf!t" style={{ width: 150, height: "auto", borderRadius: 0 }} />
      </Link>
      <div className="side-links">
        {ITEMS.map(([label, href, d]) => (
          <Link key={href} href={href} aria-current={(href === "/" ? path === "/" : path.startsWith(href) || (href === "/profile" && path.startsWith("/u/"))) ? "page" : undefined}
            className={label === "Premium" ? "gold" : undefined}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
            {label}
            {label === "Messages" && unreadMessages > 0 && <span className="side-badge" aria-label={`${unreadMessages} แชตที่ยังไม่ได้อ่าน`}>{unreadMessages > 99 ? "99+" : unreadMessages}</span>}
          </Link>
        ))}
        {loggedIn && (
          <form action={logout}>
            <button className="side-logout">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" /></svg>
              ออกจากระบบ
            </button>
          </form>
        )}
      </div>
      <Link href="/premium" className="side-promo"><strong>Go Premium</strong><span>Unlock exclusive features!</span><em>Upgrade →</em></Link>
    </aside>
  );
}
