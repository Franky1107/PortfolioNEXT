// Self-check for the expense dashboard's IST totals. Run: npm run test:expenses
import assert from "node:assert/strict";
import { shiftMonth, summarize } from "../src/lib/expenses/summary.ts";

const row = (ts: string, amount: number, type = "food") => ({ ts: new Date(ts).toISOString(), amount, type, notes: "" });
const rows = [
  row("2026-12-11T10:00:00+05:30", 250),
  row("2026-12-11T00:10:00+05:30", 40.5, "chai"), // just after IST midnight = today
  row("2026-12-10T23:50:00+05:30", 100),          // just before = yesterday
  row("2026-11-30T12:00:00+05:30", 999),          // last month
  row("2026-06-15T12:00:00+05:30", 7),            // 6 months back: outside the trend window
];
const now = new Date("2026-12-11T14:00:00+05:30");

const s = summarize(rows, now);
assert.equal(s.month, "2026-12");
assert.equal(s.today, 290.5);
assert.equal(s.total, 390.5);
assert.equal(s.count, 3);
assert.equal(s.avgPerDay, 35.5, "390.5 over 11 days so far");
assert.equal(s.days.length, 31);
assert.equal(s.days[9].total, 100);
assert.ok(s.days[10].isToday && s.days[10].total === 290.5);
assert.deepEqual(s.types, [{ type: "food", total: 350 }, { type: "chai", total: 40.5 }]);
assert.equal(s.rows[0].amount, 250, "newest first");
assert.deepEqual(s.trend.map((t) => t.month), ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
assert.deepEqual(s.trend.map((t) => t.total), [0, 0, 0, 0, 999, 390.5]);

// a past month: its own totals, average over every day, today stays today
const nov = summarize(rows, now, "2026-11");
assert.equal(nov.total, 999);
assert.equal(nov.avgPerDay, 33.3);
assert.equal(nov.today, 290.5);
assert.ok(!nov.days.some((d) => d.isToday));

assert.equal(shiftMonth("2026-01", -1), "2025-12");
assert.equal(shiftMonth("2026-12", 1), "2027-01");
console.log("test-expenses: all passed");
