import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import Dashboard from "./Dashboard";

export default function ExpensesPage() {
  return (
    <Suspense fallback={<p className="font-mono text-[13px] text-white/40">Loading…</p>}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  await requireAdmin();
  return <Dashboard />;
}
