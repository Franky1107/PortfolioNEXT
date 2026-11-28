import Link from "next/link";
import { publishedPosts } from "@/lib/blog/data";
import { formatDate } from "@/lib/blog/format";
import Reveal from "./Reveal";
import { WritingThread } from "./SectionThreads";

/** WRITING — the latest blog posts. Hidden until there's at least one published post. */
export default async function WritingSection() {
  const posts = (await publishedPosts()).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section id="writing" className="relative border-t border-white/10 px-5 py-20 md:px-[3vw] md:py-[7vw]">
      {/* the thread curls once, then slips behind the cards */}
      <WritingThread />
      <div className="relative z-[1] flex flex-wrap items-baseline justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent md:text-[12px]">( Writing )</p>
        <Link href="/blog" className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70 hover:text-accent md:text-[12px]">
          All posts →
        </Link>
      </div>
      <Reveal className="relative z-[1]">
        <h2 className="type-heavy mt-6 text-[clamp(2.2rem,5vw,4.6rem)] uppercase leading-[0.92] md:mt-[3vw]">
          Writing it down
          <br />
          so I remember.
        </h2>
      </Reveal>
      <ul data-wr="grid" className="relative z-[1] mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[18px] border border-white/10 bg-white/10 md:mt-[4vw] md:grid-cols-3">
        {posts.map((p) => (
          <Reveal as="li" key={p.id} className="bg-black">
            <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col p-6 md:p-[1.8vw]">
              <time dateTime={p.publishedAt!} className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/45 md:text-[12px]">
                {formatDate(p.publishedAt)}
              </time>
              <h3 className="mt-4 text-[20px] font-medium leading-snug group-hover:text-accent">{p.title}</h3>
              {p.summary && <p className="mt-3 text-[14px] leading-relaxed text-white/55">{p.summary}</p>}
              <span className="mt-auto pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-white/70 group-hover:text-accent">Read →</span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
