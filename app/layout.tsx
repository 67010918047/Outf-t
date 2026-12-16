import type { Metadata } from "next";
import Link from "next/link";
import Realtime from "@/components/Realtime";
import MobileTabs from "@/components/MobileTabs";
import Sidebar from "@/components/Sidebar";
import { requireVerify } from "@/lib/flags";
import { unreadChats } from "@/lib/chat";
import { currentUser } from "@/lib/auth";
import { unreadCount } from "@/lib/notify";
import { logout } from "./actions";
import "./globals.css";
import "./chrome.css";
import "./dm-extra.css";
import "./bg.css";
import "./auth-extra.css";
import "./hover.css";
import "./header.css";
import "./mobile.css";

export const metadata: Metadata = { title: "outf!t", description: "Discover, Share, Shop, Live" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const unread = user ? await unreadCount(user.id) : 0;
  const unreadMessages = user ? await unreadChats(user.id) : 0;
  return (
    <html lang="th">
      <body>
        <input type="checkbox" id="nav-toggle" className="nav-toggle" tabIndex={-1} aria-hidden="true" />
        <div className="shell">
          {user && <Realtime />}
          <Sidebar loggedIn={!!user} logout={logout} unreadMessages={unreadMessages} />
          <label htmlFor="nav-toggle" className="nav-scrim" aria-hidden="true" />
          <div className="content">
            <header>
              <label htmlFor="nav-toggle" className="m-burger" aria-label="เปิดเมนู">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              </label>
              <Link href="/" className="m-logo" aria-label="outf!t หน้าแรก">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="outf!t" />
              </Link>
              {user ? (
                <>
                  {user.isAdmin && <Link href="/admin/reports" className="head-link">รายงาน</Link>}
                  <Link href="/upload" className="post-cta">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                    <span className="cta-text">โพสต์ลุค</span>
                  </Link>
                  <Link href="/messages" className="bell" aria-label={`ข้อความ ${unreadMessages} แชตที่ยังไม่ได้อ่าน`}>
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M4 5h16v11H9l-5 4z" /></svg>
                    {unreadMessages > 0 && <b>{unreadMessages > 99 ? "99+" : unreadMessages}</b>}
                  </Link>
                  <Link href="/notifications" className="bell" aria-label={`การแจ้งเตือน ${unread} รายการใหม่`}>
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                      <path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4" />
                    </svg>
                    {unread > 0 && <b>{unread > 99 ? "99+" : unread}</b>}
                  </Link>
                  <Link href={`/u/${user.username}`} className="head-user" aria-label="โปรไฟล์ของฉัน">
                    {user.avatar ? <img src={`/img/${user.avatar}`} alt="" /> : <span>{user.username[0].toUpperCase()}</span>}
                    {user.username}
                  </Link>
                </>
              ) : <Link href="/login" className="post-cta">เข้าสู่ระบบ / สมัคร</Link>}
            </header>
            <main>
              {requireVerify && user && !user.verified && (
                <p className="verify-banner" role="status">ยังไม่ได้ยืนยันอีเมล (ต้องยืนยันก่อนโพสต์ลุค)<Link href="/account">ยืนยันตอนนี้</Link></p>
              )}
              {children}
            </main>
          </div>
        </div>
        <MobileTabs loggedIn={!!user} unreadMessages={unreadMessages} />
      </body>
    </html>
  );
}
