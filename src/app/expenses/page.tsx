import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import Dashboard from "./Dashboard";

export default function ExpensesPage() {
  return (
    <Suspense fallback={<p className="p-10 text-[14px] text-slate-400">Loading…</p>}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  await requireAdmin(); // not logged in → /admin/login
  return <Dashboard />;
}
