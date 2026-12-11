import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import { messagesDb } from "@/lib/messages";
import { card, istDate, label, PageHeader } from "../ui";

export default function MessagesPage() {
  return (
    <>
      <PageHeader title="Messages" sub="Contact form" />
      <Suspense fallback={<p className={label}>Loading…</p>}>
        <List />
      </Suspense>
    </>
  );
}

async function List() {
  await requireAdmin();
  const store = messagesDb();
  if (!store) return <p className="font-mono text-[13px] text-accent">No database connected yet — add DATABASE_URL (connect Neon in Vercel).</p>;
  const messages = await store.latest(); // shortcut: loads every message; add paging if this grows past a few hundred
  if (messages.length === 0) return <p className="text-white/60">No messages yet. New contact-form messages will show up here.</p>;
  return (
    <>
      <p className={`${label} mb-4`}>{messages.length} message{messages.length === 1 ? "" : "s"}</p>
      <ul className="flex flex-col gap-4">
        {messages.map((m) => (
          <li key={m.id} className={`${card} p-5`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[17px] font-medium">
                {m.name} <span className="ml-1 text-[14px] font-normal text-white/50">{m.email}</span>
              </p>
              <p className="font-mono text-[12px] text-white/45">{istDate(m.createdAt)}</p>
            </div>
            <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-white/80">{m.body}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
