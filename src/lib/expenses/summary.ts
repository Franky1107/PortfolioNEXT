import type { Expense } from "./fetch";

const TZ = "Asia/Kolkata";
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // yyyy-mm-dd
const round = (n: number) => Math.round(n * 100) / 100;

/** Today / this month totals, per-day bars, per-type totals and the latest rows — all on IST dates. */
export function summarize(rows: Expense[], now: Date) {
  const today = dayKey(now);
  const month = today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, total: 0, isToday: i + 1 === Number(today.slice(8)) }));
  const types = new Map<string, number>();
  let todayTotal = 0;
  let monthTotal = 0;

  for (const r of rows) {
    const key = dayKey(new Date(r.ts));
    if (key.slice(0, 7) !== month) continue;
    monthTotal += r.amount;
    if (key === today) todayTotal += r.amount;
    days[Number(key.slice(8)) - 1].total += r.amount;
    types.set(r.type, (types.get(r.type) ?? 0) + r.amount);
  }

  const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  return {
    today: round(todayTotal),
    month: round(monthTotal),
    monthName: new Intl.DateTimeFormat("en-IN", { timeZone: TZ, month: "long", year: "numeric" }).format(now),
    days: days.map((d) => ({ ...d, total: round(d.total) })),
    types: [...types].map(([type, total]) => ({ type, total: round(total) })).sort((a, b) => b.total - a.total),
    recent: [...rows].sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 10).map((r) => ({ ...r, when: fmt.format(new Date(r.ts)) })),
  };
}
