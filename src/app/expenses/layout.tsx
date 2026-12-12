import type { Metadata } from "next";

export const metadata: Metadata = { title: "Expense Tracker", robots: { index: false, follow: false } };

/** Light, full-screen app shell: covers the site's black background. */
export default function ExpensesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#eef2f6] text-slate-600">{children}</div>;
}
