import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/blog/auth";
import { db } from "@/lib/blog/data";
import { formatDate } from "@/lib/blog/format";
import { card, label, PageHeader } from "../ui";

export default function BlogAdmin() {
  return (
    <>
      <PageHeader title="Blog" sub="Posts">
        <Link href="/admin/blog/new" className="rounded-full bg-white px-5 py-2.5 text-[15px] font-medium text-black hover:bg-accent hover:text-white">
          + New post
        </Link>
      </PageHeader>
      <Suspense fallback={<p className={label}>Loading…</p>}>
        <Posts />
      </Suspense>
    </>
  );
}

async function Posts() {
  await requireAdmin();
  const repo = db();
  const posts = (await repo?.listAll()) ?? [];
  if (!repo) return <p className="font-mono text-[13px] text-accent">No database connected yet — add DATABASE_URL (connect Neon in Vercel).</p>;
  if (posts.length === 0) return <p className="text-white/60">No posts yet. Write your first one.</p>;
  return (
    <ul className={`${card} divide-y divide-white/10`}>
      {posts.map((p) => (
        <li key={p.id}>
          <Link href={`/admin/blog/edit/${p.id}`} className="group flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <span className="text-[17px] font-medium group-hover:text-accent">{p.title}</span>
            <span className="flex items-center gap-3">
              <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] ${p.published ? "bg-emerald-400/15 text-emerald-300" : "bg-white/10 text-white/60"}`}>
                {p.published ? "Published" : "Draft"}
              </span>
              <span className="font-mono text-[12px] text-white/45">edited {formatDate(p.updatedAt)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
