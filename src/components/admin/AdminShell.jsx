import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "@/lib/client-api";
const NAV = [
  { href: "/admin", label: "Dashboard", icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" },
  { href: "/admin/media", label: "Media library", icon: "M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 5M16 8h.01" },
  { href: "/admin/portfolio", label: "Home page content", icon: "M4 5h16v14H4zM4 9h16M9 9v10" },
  { href: "/admin/categories", label: "Categories", icon: "M4 6h16M4 12h16M4 18h10" },
  { href: "/admin/bookings", label: "Bookings", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: "M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.4 1a7 7 0 00-2-1.2L14 3h-4l-.5 2.7a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.4-1a7 7 0 002 1.2L10 21h4l.5-2.7a7 7 0 002-1.2l2.4 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z",
  },
  { href: "/admin/activity", label: "Activity log", icon: "M12 8v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { href: "/admin/preview", label: "Preview website", icon: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z" },
];
function Icon({ d }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
export function AdminShell({ email, name, children }) {
  const router = useRouter();
  const { pathname } = router;
  const [open, setOpen] = useState(false);
  const isActive = (href) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST", body: {} });
    } catch {
      /* ignore, redirect anyway */
    }
    router.replace("/admin/login");
  }
  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 p-4">
      <div className="mb-5 flex items-center gap-3 px-2 py-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white font-display font-bold text-white">
          <img src="/salvora-mark.png" alt="" className="h-full w-full object-contain p-1" />
        </span>
        <span className="font-display font-bold">Salvora Admin</span>
      </div>
      {NAV.map((n, i) => {
        const active = isActive(n.href);
        return (
          <div key={n.href} className="contents">
            {n.group && n.group !== NAV[i - 1]?.group && (
              <p className="mb-1 mt-4 px-3 font-mono text-[11px] uppercase tracking-widest text-stone-400">{n.group}</p>
            )}
          <Link
            href={n.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-[44px] items-center gap-3 rounded-md px-3 text-[15px] font-medium transition-colors ${active ? "text-brand-dark" : "text-stone-600 hover:bg-stone-100"}`}
          >
            {active && (
              <motion.span
                layoutId="admin-nav-pill"
                className="absolute inset-0 rounded-md bg-brand/10"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <span className="relative">
              <Icon d={n.icon} />
            </span>
            <span className="relative">{n.label}</span>
          </Link>
          </div>
        );
      })}
      <div className="mt-auto flex flex-col gap-2 border-t border-stone-200 pt-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="btn-admin-ghost">
          View public site ↗
        </a>
        <div className="px-1 pt-2 text-xs text-stone-500">
          <p className="truncate font-medium text-stone-700">{name}</p>
          <p className="truncate">{email}</p>
        </div>
        <button type="button" onClick={logout} className="btn-admin-ghost">
          Sign out
        </button>
      </div>
    </nav>
  );
  return (
    <div className="lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-stone-200 bg-white lg:block">
        {sidebar}
      </aside>

      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 lg:hidden">
        <span className="font-display font-bold">Salvora Admin</span>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="btn-admin-ghost !px-3"
        >
          Menu
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex bg-stone-900/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="h-full w-[260px] max-w-[85vw] bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              {sidebar}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="min-w-0 p-4 sm:p-8">
        <div className="mx-auto max-w-[1080px]">{children}</div>
      </main>
    </div>
  );
}
