"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { logout } from "@/app/admin/actions";
import type { Expense } from "@/lib/expenses/fetch";
import { monthOf, shiftMonth, summarize } from "@/lib/expenses/summary";
import { DailyBars, Donut, inr, TrendLine, type Slice } from "./charts";

const POLL_MS = 30_000; // shortcut: polling, not push — Apps Script can't stream; 30 s is plenty for a personal log
// Slice colours; types past the 9th are grouped as "Others" (last colour).
const COLORS = ["#7ee8c7", "#d4e157", "#f6c344", "#c0785a", "#3b82f6", "#ef8a80", "#b05fd6", "#7c4ddb", "#3f51b5", "#4fb3d9"];
const card = "rounded-md bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]";

export default function Dashboard() {
  const [rows, setRows] = useState<Expense[] | null>(null);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState<Date | null>(null);
  const [month, setMonth] = useState(() => monthOf(new Date()));

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/expenses", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
        if (alive) {
          setRows(data.rows);
          setError("");
          setUpdated(new Date());
        }
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Couldn’t load expenses.");
      }
    };
    load();
    const timer = setInterval(load, POLL_MS);
    const onFocus = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, []);

  const now = new Date();
  const s = rows ? summarize(rows, now, month) : null;
  const isCurrent = month === monthOf(now);

  const slices: Slice[] = s ? s.types.slice(0, 9).map((t, i) => ({ label: t.type || "Untyped", value: t.total, color: COLORS[i] })) : [];
  const others = s ? s.types.slice(9).reduce((sum, t) => sum + t.total, 0) : 0;
  if (others > 0) slices.push({ label: "Others", value: Math.round(others * 100) / 100, color: COLORS[9] });

  return (
    <div className="md:flex">
      {/* sidebar (a top bar on phones) */}
      <aside className="flex flex-col items-center gap-5 border-b border-slate-200 bg-white px-6 py-6 md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 self-start">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#2196f3] text-[13px] font-bold text-[#2196f3]">₹</span>
          <span className="text-[14px] font-bold uppercase tracking-wide text-[#2196f3]">Expense Tracker</span>
        </div>
        <div className="mt-4 hidden h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#4a8fe7] to-[#7c4ddb] text-[26px] font-semibold text-white md:flex">SM</div>
        <p className="hidden text-[15px] font-medium text-slate-800 md:block">Sourav Mallick</p>
        <p className="hidden rounded border border-slate-200 px-3 py-1 text-[13px] text-slate-700 md:block">
          {s ? `${inr(s.total)} this month` : "…"}
        </p>
        <Link href="/admin" className="self-start text-[13px] text-slate-500 hover:text-[#2196f3]">← Admin portal</Link>
        <nav className="flex w-full gap-2 md:mt-6 md:flex-col md:gap-3">
          <a href="#top" className="flex-1 rounded-full bg-gradient-to-r from-[#4a8fe7] to-[#6a7df0] px-4 py-2 text-center text-[13px] font-medium text-white">
            Dashboard
          </a>
          <a href="#transactions" className="flex-1 rounded-full px-4 py-2 text-center text-[13px] hover:bg-slate-100">
            Transactions
          </a>
          <form action={logout} className="flex-1">
            <button className="w-full rounded-full px-4 py-2 text-[13px] hover:bg-slate-100">Log out</button>
          </form>
        </nav>
      </aside>

      <main id="top" className="min-w-0 flex-1 p-4 md:p-6">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[17px] font-medium text-slate-700">Dashboard</h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-slate-400">
              <span className={`h-1.5 w-1.5 rounded-full ${error ? "bg-rose-500" : "animate-pulse bg-emerald-500"}`} aria-hidden />
              {updated ? `Live · updated ${updated.toLocaleTimeString("en-IN", { timeStyle: "short" })}` : "Connecting…"}
            </p>
          </div>
          <div className="flex items-center rounded border border-slate-200 bg-white text-[13px]">
            <button onClick={() => setMonth(shiftMonth(month, -1))} className="px-3 py-2 hover:bg-slate-50" aria-label="Previous month">‹</button>
            <span className="min-w-36 text-center text-slate-700">{s?.monthName ?? month}</span>
            <button onClick={() => setMonth(shiftMonth(month, 1))} disabled={isCurrent} className="px-3 py-2 hover:bg-slate-50 disabled:opacity-30" aria-label="Next month">›</button>
          </div>
        </header>

        {error && <p role="alert" className={`${card} mb-5 p-4 text-[14px] text-rose-600`}>{error}</p>}
        {!s && !error && <p className="text-[14px] text-slate-400">Loading…</p>}

        {s && (
          <div className="flex flex-col gap-5">
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Spent this month", value: inr(s.total), color: "#ec6b8f" },
                { label: "Today", value: inr(s.today), color: "#4a8fe7" },
                { label: "Average / day", value: inr(s.avgPerDay), color: "#6abf69" },
                { label: "Transactions", value: String(s.count), color: "#3bc0d6" },
              ].map((c) => (
                <div key={c.label} className={`${card} px-4 py-5 text-center`}>
                  <p className="text-[clamp(1.3rem,3vw,1.75rem)] font-normal" style={{ color: c.color }}>{c.value}</p>
                  <p className="mt-1 text-[12px] text-slate-500">{c.label}</p>
                </div>
              ))}
            </section>

            <section className={`${card} p-5`}>
              <h2 className="text-[15px] text-slate-700">Total Expenses</h2>
              <p className="text-[12px] text-slate-400">{s.monthName}</p>
              {slices.length === 0 ? (
                <p className="py-12 text-center text-[14px] text-slate-400">No expenses this month.</p>
              ) : (
                <div className="mt-2 grid items-center gap-6 lg:grid-cols-[3fr_2fr]">
                  <div className="mx-auto w-full max-w-[520px]"><Donut slices={slices} /></div>
                  <table className="w-full text-[13px]">
                    <tbody>
                      {slices.map((t) => (
                        <tr key={t.label}>
                          <td className="py-1.5">
                            <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: t.color }} aria-hidden />
                            {t.label}
                          </td>
                          <td className="py-1.5 text-right tabular-nums text-slate-700">{inr(t.value)}</td>
                          <td className="w-16 py-1.5 text-right tabular-nums text-slate-400">{((t.value / s.total) * 100).toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="grid gap-5 lg:grid-cols-2">
              <div className={`${card} p-5`}>
                <h2 className="mb-3 text-[15px] text-slate-700">Daily Spending</h2>
                <DailyBars days={s.days} />
              </div>
              <div className={`${card} p-5`}>
                <h2 className="mb-3 text-[15px] text-slate-700">Monthly Trend</h2>
                <TrendLine points={s.trend} />
              </div>
            </section>

            <section id="transactions" className={`${card} scroll-mt-4 p-5`}>
              <h2 className="mb-3 text-[15px] text-slate-700">Transactions · {s.monthName}</h2>
              {s.rows.length === 0 ? (
                <p className="py-6 text-center text-[14px] text-slate-400">Nothing logged this month.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="text-[12px] text-slate-400">
                      <tr className="border-b border-slate-100">
                        <th className="py-2 font-normal">Date</th>
                        <th className="py-2 font-normal">Type</th>
                        <th className="py-2 font-normal">Notes</th>
                        <th className="py-2 text-right font-normal">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.rows.map((r) => (
                        <tr key={r.ts + r.amount} className="border-b border-slate-100 last:border-0">
                          <td className="whitespace-nowrap py-2.5 pr-4 text-slate-500">{r.when}</td>
                          <td className="py-2.5 pr-4 text-slate-700">{r.type || "—"}</td>
                          <td className="py-2.5 pr-4 text-slate-500">{r.notes}</td>
                          <td className="py-2.5 text-right tabular-nums text-slate-800">{inr(r.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
