"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/feedback", label: "Feedback" },
  { href: "/admin/settings", label: "Settings" },
];

const NotifyContext = createContext(() => {});

// Show a short message at the bottom of any admin page: notify("Saved") or notify(text, "error").
export const useNotify = () => useContext(NotifyContext);

// Frame shared by every admin page: top bar with page links, and the toast.
export function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);

  const notify = useCallback((text, tone = "ok") => {
    setNotice({ text, tone });
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 4000);
  }, []);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <NotifyContext.Provider value={notify}>
      <div className="min-h-[100svh] bg-tile">
        <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 px-5 sm:h-14">
            <p className="flex h-14 items-center font-title text-[22px] font-[575] tracking-[-0.03em] sm:h-auto">
              fionails&nbsp;<span className="font-sans text-[15px] font-medium tracking-normal text-muted">admin</span>
            </p>

            <nav aria-label="Admin pages" className="order-last -mx-2 flex w-full gap-1 overflow-x-auto pb-2 text-[15px] sm:order-none sm:mx-0 sm:w-auto sm:pb-0">
              {NAV.map(({ href, label }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`shrink-0 rounded-full px-3 py-2 font-medium ${active ? "bg-ink text-white" : "text-ink hover:bg-tile"}`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 text-[15px]">
              <a href="/" target="_blank" rel="noopener" className="rounded-full px-3 py-2 hover:bg-tile">
                View site
              </a>
              <button type="button" onClick={logout} className="rounded-full px-3 py-2 hover:bg-tile">
                Log out
              </button>
            </div>
          </div>
        </header>

        {children}

        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5">
          {notice && (
            <p
              className={`rounded-full px-5 py-3 text-[15px] font-medium text-white shadow-xl ${
                notice.tone === "error" ? "bg-[#b3261e]" : "bg-ink"
              }`}
            >
              {notice.text}
            </p>
          )}
        </div>
      </div>
    </NotifyContext.Provider>
  );
}
