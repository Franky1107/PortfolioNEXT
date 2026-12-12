"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/lib/expenses/fetch";
import { summarize } from "@/lib/expenses/summary";

const POLL_MS = 30_000; // shortcut: polling, not push — Apps Script can't stream; 30 s is plenty for a personal log
const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const label = "font-mono text-[12px] uppercase tracking-[0.12em] text-white/60";

export default function Dashboard() {
  const [rows, setRows] = useState<Expense[] | null>(null);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState<Date | null>(null);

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

  const s = rows ? summarize(rows, new Date()) : null;
  const maxDay = s ? Math.max(1, ...s.days.map((d) => d.total)) : 1;
  const maxType = s ? Math.max(1, ...s.types.map((t) => t.total)) : 1;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <h1 className="type-heavy text-[clamp(2.4rem,6vw,4rem)] uppercase leading-none">Expenses</h1>
        <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-white/50">
          <span className={`h-2 w-2 rounded-full ${error ? "bg-accent" : "bg-emerald-400 animate-pulse"}`} aria-hidden />
          {updated ? `Live · updated ${updated.toLocaleTimeString("en-IN", { timeStyle: "short" })}` : "Connecting…"}
        </p>
      </div>

      {error && <p role="alert" className="mt-6 font-mono text-[13px] text-accent">{error}</p>}
      {!s && !error && <p className="mt-8 font-mono text-[13px] text-white/40">Loading…</p>}

      {s && (
        <>
          <section className="grid grid-cols-2 gap-6 border-b border-white/10 py-8">
            <div>
              <p className={label}>Today</p>
              <p className="type-heavy mt-2 text-[clamp(2rem,5vw,3.4rem)] leading-none">{inr(s.today)}</p>
            </div>
            <div>
              <p className={label}>{s.monthName}</p>
              <p className="type-heavy mt-2 text-[clamp(2rem,5vw,3.4rem)] leading-none">{inr(s.month)}</p>
            </div>
          </section>

          <section className="border-b border-white/10 py-8">
            <p className={label}>Daily — {s.monthName}</p>
            <div className="mt-6 flex h-48 items-end gap-[3px]" role="img" aria-label={`Daily spending in ${s.monthName}`}>
              {s.days.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
                  <div
                    className={`rounded-t-sm ${d.isToday ? "bg-accent" : "bg-white/70 group-hover:bg-white"}`}
                    style={{ height: `${(d.total / maxDay) * 100}%`, minHeight: d.total ? 2 : 0 }}
                  />
                  <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-mono text-[11px] text-white group-hover:block">
                    {d.day}: {inr(d.total)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[11px] text-white/40">
              <span>1</span>
              <span>{s.days.length}</span>
            </div>
          </section>

          <section className="grid gap-10 py-8 md:grid-cols-2">
            <div>
              <p className={label}>By type — {s.monthName}</p>
              {s.types.length === 0 && <p className="mt-4 text-white/50">Nothing this month yet.</p>}
              <ul className="mt-4 flex flex-col gap-3">
                {s.types.map((t) => (
                  <li key={t.type}>
                    <div className="flex justify-between text-[15px]">
                      <span>{t.type || "—"}</span>
                      <span className="font-mono">{inr(t.total)}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${(t.total / maxType) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={label}>Latest</p>
              <ul className="mt-4">
                {s.recent.map((r) => (
                  <li key={r.ts + r.amount} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                    <span className="min-w-0">
                      <span className="text-[15px]">{r.type || "—"}</span>
                      {r.notes && <span className="ml-2 text-[13px] text-white/50">{r.notes}</span>}
                      <span className="block font-mono text-[11px] text-white/40">{r.when}</span>
                    </span>
                    <span className="font-mono text-[15px]">{inr(r.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </>
  );
}
