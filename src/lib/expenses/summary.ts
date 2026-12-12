import type { Expense } from "./fetch";

const TZ = "Asia/Kolkata";
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // yyyy-mm-dd
const round = (n: number) => Math.round(n * 100) / 100;

/** "2026-12" plus `delta` months */
export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export const monthOf = (now: Date) => dayKey(now).slice(0, 7);

const monthLabel = (month: string, style: "long" | "short") =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", month: style, year: style === "long" ? "numeric" : undefined }).format(
    new Date(`${month}-01T00:00:00Z`),
  );

/**
 * Everything the dashboard shows for one month (default: this month), all on IST dates:
 * totals, per-day bars, per-type totals, a 6-month trend and that month's rows.
 */
export function summarize(rows: Expense[], now: Date, month = monthOf(now)) {
  const today = dayKey(now);
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, total: 0, isToday: `${month}-${String(i + 1).padStart(2, "0")}` === today }));
  const trendMonths = Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5));
  const trend = new Map(trendMonths.map((k) => [k, 0]));
  const types = new Map<string, number>();
  const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const monthRows: (Expense & { when: string })[] = [];
  let todayTotal = 0;
  let monthTotal = 0;

  for (const r of rows) {
    const key = dayKey(new Date(r.ts));
    const k = key.slice(0, 7);
    if (trend.has(k)) trend.set(k, trend.get(k)! + r.amount);
    if (key === today) todayTotal += r.amount;
    if (k !== month) continue;
    monthTotal += r.amount;
    days[Number(key.slice(8)) - 1].total += r.amount;
    types.set(r.type, (types.get(r.type) ?? 0) + r.amount);
    monthRows.push({ ...r, when: fmt.format(new Date(r.ts)) });
  }

  // average over the days that have happened so far (whole month for past months, 0 for future ones)
  const thisMonth = today.slice(0, 7);
  const daysSoFar = month < thisMonth ? daysInMonth : month === thisMonth ? Number(today.slice(8)) : 0;

  return {
    month,
    monthName: monthLabel(month, "long"),
    today: round(todayTotal),
    total: round(monthTotal),
    count: monthRows.length,
    avgPerDay: daysSoFar ? round(monthTotal / daysSoFar) : 0,
    days: days.map((d) => ({ ...d, total: round(d.total) })),
    types: [...types].map(([type, total]) => ({ type, total: round(total) })).sort((a, b) => b.total - a.total),
    trend: trendMonths.map((k) => ({ month: k, label: monthLabel(k, "short"), total: round(trend.get(k)!) })),
    rows: monthRows.sort((a, b) => b.ts.localeCompare(a.ts)),
  };
}
