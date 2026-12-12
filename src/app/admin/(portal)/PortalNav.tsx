"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "../actions";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const ITEMS = [
  { label: "Overview", href: "/admin", icon: icon("M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z") },
  { label: "Expenses", href: "/admin/expenses", icon: icon("M12 3v18M17 6.5c0-1.4-2.2-2.5-5-2.5s-5 1.1-5 2.5S9.2 9 12 9.5s5 1.6 5 3-2.2 2.5-5 2.5-5-1.1-5-2.5") },
  { label: "Blog", href: "/admin/blog", icon: icon("M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4") },
  { label: "Messages", href: "/admin/messages", icon: icon("M4 5h16v11H8l-4 4z") },
];

const isActive = (path: string, href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

/** Highlights the current section (needs the URL, so it sits behind <Suspense>). */
export default function PortalNav() {
  return <NavView path={usePathname()} />;
}

/** The nav itself; also the Suspense fallback (with path "" = nothing highlighted). */
export function NavView({ path }: { path: string }) {
  return (
    <>
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-[100svh] w-60 shrink-0 flex-col border-r border-white/10 px-5 py-8 md:flex">
        <Link href="/admin" className="flex items-baseline gap-2">
          <span className="type-wide text-[1.3rem] leading-none">SM</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Admin</span>
        </Link>
        <nav aria-label="Admin" className="mt-12 flex flex-col gap-1">
          {ITEMS.map((it) => {
            const on = isActive(path, it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                aria-current={on ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${on ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white"}`}
              >
                <span className={on ? "text-accent" : ""}>{it.icon}</span>
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-3 font-mono text-[12px] uppercase tracking-[0.12em]">
          <Link href="/" className="text-white/50 hover:text-accent">View site ↗</Link>
          <form action={logout}>
            <button className="uppercase text-white/50 hover:text-accent">Log out</button>
          </form>
        </div>
      </aside>

      {/* phones: top bar + bottom tab bar */}
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 md:hidden">
        <Link href="/admin" className="flex items-baseline gap-2">
          <span className="type-wide text-[1.15rem] leading-none">SM</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Admin</span>
        </Link>
        <form action={logout}>
          <button className="font-mono text-[12px] uppercase tracking-[0.12em] text-white/60">Log out</button>
        </form>
      </header>
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-black/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        {ITEMS.map((it) => {
          const on = isActive(path, it.href);
          return (
            <Link key={it.href} href={it.href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${on ? "text-accent" : "text-white/55"}`}>
              {it.icon}
              {it.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
