import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import { label, PageHeader } from "../ui";
import Dashboard from "./Dashboard";

export default function ExpensesPage() {
  return (
    <>
      <PageHeader title="Expenses" sub="Tracker" />
      <Suspense fallback={<p className={label}>Loading…</p>}>
        <Gate />
      </Suspense>
    </>
  );
}

async function Gate() {
  await requireAdmin();
  return <Dashboard />;
}
