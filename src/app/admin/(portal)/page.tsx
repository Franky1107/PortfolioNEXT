import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import { db } from "@/lib/blog/data";
import { formatDate } from "@/lib/blog/format";
import { fetchExpenses } from "@/lib/expenses/fetch";
import { summarize } from "@/lib/expenses/summary";
import { messagesDb } from "@/lib/messages";
import { card, istDate, label, PageHeader } from "./ui";

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function Overview() {
  return (
    <>
      <PageHeader title="Overview" sub="Welcome back, Sourav" />
      <Suspense fallback={<p className={label}>Loading…</p>}>
        <Dashboard />
      </Suspense>
    </>
  );
}

function CardHead({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between">
      <h2 className={label}>{title}</h2>
      <Link href={href} className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/50 hover:text-accent">
        {link} →
      </Link>
    </div>
  );
}

const Notice = ({ children }: { children: React.ReactNode }) => <p className="font-mono text-[12px] text-accent">{children}</p>;

async function Dashboard() {
  await requireAdmin();
  const store = messagesDb();
  // each source fails on its own: a missing env var only blanks its own card
  const [exp, posts, latest, total] = await Promise.allSettled([
    fetchExpenses(),
    db()?.listAll() ?? Promise.reject(new Error("No database connected (DATABASE_URL).")),
    store?.latest(3) ?? Promise.reject(new Error("No database connected (DATABASE_URL).")),
    store?.count() ?? Promise.reject(new Error("No database connected (DATABASE_URL).")),
  ]);
  const s = exp.status === "fulfilled" ? summarize(exp.value, new Date()) : null;
  const maxDay = s ? Math.max(1, ...s.days.map((d) => d.total)) : 1;
  const why = (r: PromiseSettledResult<unknown>) => (r.status === "rejected" ? String((r.reason as Error)?.message ?? r.reason) : "");

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* spending */}
      <section className={`${card} p-6 lg:col-span-2`}>
        <CardHead title="Spending" href="/admin/expenses" link="Open tracker" />
        {!s ? (
          <Notice>{why(exp)}</Notice>
        ) : (
          <div className="grid gap-6 md:grid-cols-[auto_auto_1fr] md:items-end md:gap-10">
            <div>
              <p className={label}>{s.monthName}</p>
              <p className="type-heavy mt-2 text-[clamp(2rem,4vw,2.8rem)] leading-none">{inr(s.total)}</p>
            </div>
            <div>
              <p className={label}>Today</p>
              <p className="type-heavy mt-2 text-[clamp(2rem,4vw,2.8rem)] leading-none text-accent">{inr(s.today)}</p>
            </div>
            <div className="flex h-20 items-end gap-[3px]" role="img" aria-label={`Daily spending in ${s.monthName}`}>
              {s.days.map((d) => (
                <div
                  key={d.day}
                  title={`${d.day}: ${inr(d.total)}`}
                  className={`flex-1 rounded-t-sm ${d.isToday ? "bg-accent" : "bg-white/40"}`}
                  style={{ height: `${(d.total / maxDay) * 100}%`, minHeight: 2 }}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* latest expenses */}
      <section className={`${card} p-6`}>
        <CardHead title="Latest expenses" href="/admin/expenses#transactions" link="All" />
        {!s ? (
          <Notice>{why(exp)}</Notice>
        ) : exp.status === "fulfilled" && exp.value.length === 0 ? (
          <p className="text-white/50">Nothing logged yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {[...(exp.status === "fulfilled" ? exp.value : [])]
              .sort((a, b) => b.ts.localeCompare(a.ts))
              .slice(0, 5)
              .map((r) => (
                <li key={r.ts + r.amount} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="min-w-0">
                    <span className="text-[15px]">{r.type || "—"}</span>
                    {r.notes && <span className="ml-2 text-[13px] text-white/45">{r.notes}</span>}
                    <span className="block font-mono text-[11px] text-white/40">{istDate(r.ts)}</span>
                  </span>
                  <span className="font-mono text-[15px]">{inr(r.amount)}</span>
                </li>
              ))}
          </ul>
        )}
      </section>

      {/* blog */}
      <section className={`${card} p-6`}>
        <CardHead title="Blog" href="/admin/blog" link="Manage" />
        {posts.status === "rejected" ? (
          <Notice>{why(posts)}</Notice>
        ) : (
          <>
            <div className="flex gap-10">
              <div>
                <p className="type-heavy text-[2.4rem] leading-none">{posts.value.filter((p) => p.published).length}</p>
                <p className={`${label} mt-2`}>Published</p>
              </div>
              <div>
                <p className="type-heavy text-[2.4rem] leading-none text-white/60">{posts.value.filter((p) => !p.published).length}</p>
                <p className={`${label} mt-2`}>Drafts</p>
              </div>
            </div>
            {posts.value[0] && (
              <p className="mt-6 text-[14px] text-white/60">
                Last edited:{" "}
                <Link href={`/admin/blog/edit/${posts.value[0].id}`} className="text-white hover:text-accent">
                  {posts.value[0].title}
                </Link>{" "}
                <span className="font-mono text-[12px] text-white/40">· {formatDate(posts.value[0].updatedAt)}</span>
              </p>
            )}
          </>
        )}
      </section>

      {/* messages */}
      <section className={`${card} p-6 lg:col-span-2`}>
        <CardHead title={`Messages${total.status === "fulfilled" ? ` · ${total.value}` : ""}`} href="/admin/messages" link="All" />
        {latest.status === "rejected" ? (
          <Notice>{why(latest)}</Notice>
        ) : latest.value.length === 0 ? (
          <p className="text-white/50">No messages yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {latest.value.map((m) => (
              <li key={m.id} className="py-3">
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[15px] font-medium">
                    {m.name} <span className="ml-1 text-[13px] font-normal text-white/45">{m.email}</span>
                  </span>
                  <span className="font-mono text-[11px] text-white/40">{istDate(m.createdAt)}</span>
                </p>
                <p className="mt-1 line-clamp-2 text-[14px] text-white/70">{m.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
