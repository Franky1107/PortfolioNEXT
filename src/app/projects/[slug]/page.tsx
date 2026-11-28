import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROJECTS, projectBySlug } from "@/lib/projects";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  return p ? { title: `${p.name} — Sourav Mallick`, description: p.description } : { title: "Project not found" };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const slug = (await params).slug;
  const p = projectBySlug(slug);
  if (!p) notFound();
  const i = PROJECTS.indexOf(p);
  const nextProject = PROJECTS[(i + 1) % PROJECTS.length];
  const cs = p.caseStudy;

  return (
    <article className="pt-10">
      <Link href="/#projects" className="font-mono text-[12px] uppercase tracking-[0.12em] text-white/50 hover:text-accent">
        ← All projects
      </Link>

      <p className="mt-8 font-mono text-[12px] uppercase tracking-[0.12em] text-accent">
        {String(i + 1).padStart(2, "0")} · {[p.type, p.year, p.status].filter(Boolean).join(" · ")}
      </p>
      <h1 className="type-heavy mt-3 text-[clamp(2rem,6vw,3.2rem)] leading-[1.02]">{p.name}</h1>
      <p className="mt-5 text-[17px] leading-relaxed text-white/70">{p.description}</p>

      {(p.links.repo || p.links.live) && (
        <p className="mt-6 flex flex-wrap gap-5 font-mono text-[12px] uppercase tracking-[0.12em]">
          {p.links.repo && (
            <a href={p.links.repo} target="_blank" rel="noreferrer" className="border-b border-white/40 pb-1 hover:border-accent hover:text-accent">
              View code ↗
            </a>
          )}
          {p.links.live && (
            <a href={p.links.live} target="_blank" rel="noreferrer" className="border-b border-white/40 pb-1 hover:border-accent hover:text-accent">
              Live demo ↗
            </a>
          )}
        </p>
      )}

      <div className="mt-10 overflow-hidden rounded-[14px] border border-white/10">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt="" className="aspect-[16/10] w-full object-cover" />
        ) : (
          <div className="project-art relative aspect-[16/10] w-full" style={{ "--h": p.hue } as React.CSSProperties}>
            <span className="type-wide absolute bottom-[6%] left-[5%] text-[clamp(3rem,10vw,6rem)] leading-none text-white/90">
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>

      <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-[14px] border border-white/10 bg-white/10 sm:auto-cols-fr sm:grid-flow-col">
        {p.metrics.map((m) => (
          <div key={m.label} className="bg-black p-5">
            <dd className="type-heavy text-[2rem] leading-none text-accent">{m.value}</dd>
            <dt className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">{m.label}</dt>
          </div>
        ))}
        <div className="bg-black p-5">
          <dd className="flex flex-wrap gap-1.5">
            {p.stack.map((t) => (
              <span key={t} className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-white/70">
                {t}
              </span>
            ))}
          </dd>
          <dt className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">Stack</dt>
        </div>
      </dl>

      <div className="prose-blog mt-12">
        {cs.context && <p><em>{cs.context}</em></p>}
        <h2>The problem</h2>
        <p>{cs.problem}</p>
        <h2>How I built it</h2>
        <ul>
          {cs.approach.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <h2>{p.status ? "Where it is now" : "Outcome"}</h2>
        <ul>
          {cs.outcome.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        {cs.next && (
          <>
            <h2>Next up</h2>
            <ul>
              {cs.next.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <Link href={`/projects/${nextProject.slug}`} className="group mt-16 block border-t border-white/10 pt-8">
        <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-white/45">Next project →</span>
        <span className="type-heavy mt-2 block text-[clamp(1.4rem,4vw,2rem)] leading-tight group-hover:text-accent">{nextProject.name}</span>
      </Link>
    </article>
  );
}
