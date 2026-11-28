import Reveal from "./Reveal";
import { StackThread } from "./SectionThreads";

/**
 * STACK — the tools I actually use, grouped by what they're for.
 * Keep this honest: only list what you could talk about in an interview.
 */
const GROUPS: { title: string; note: string; tools: string[] }[] = [
  { title: "Languages", note: "What I write every day", tools: ["Python", "Java", "JavaScript", "C"] },
  { title: "Data", note: "Pipelines, cleaning, analysis", tools: ["PySpark", "Pandas", "ETL pipelines", "Data validation", "Window functions", "Power BI"] },
  { title: "Backend & web", note: "APIs and the apps on top", tools: ["FastAPI", "Node.js", "Express", "React", "Tailwind CSS"] },
  { title: "Databases", note: "Where the data lives", tools: ["MongoDB", "MySQL"] },
  { title: "Tools", note: "Shipping and collaborating", tools: ["Git", "GitHub", "Linux / Ubuntu", "VS Code", "Vercel"] },
];

const LEARNING = ["Docker", "Kafka", "OpenShift", "RAG with LLMs"];

export default function StackSection() {
  return (
    <section id="stack" className="relative border-t border-white/10 px-5 py-20 md:px-[3vw] md:py-[7vw]">
      {/* the thread: into the gutter, under the grid, a loop round "Currently learning" */}
      <StackThread />
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent md:text-[12px]">( Stack )</p>
      <div className="mt-6 grid grid-cols-1 gap-8 md:mt-[3vw] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:gap-[4vw]">
        <div data-st="head">
        <Reveal>
          <h2 className="type-heavy text-[clamp(2.2rem,5vw,4.6rem)] uppercase leading-[0.92]">
            The tools
            <br />I reach for.
          </h2>
          <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-white/65 md:text-[16px]">
            From raw files to dashboards and APIs — the stack behind the projects above.
          </p>
        </Reveal>
        </div>

        <ul data-st="grid" className="grid grid-cols-1 gap-px overflow-hidden rounded-[18px] border border-white/10 bg-white/10 sm:grid-cols-2">
          {GROUPS.map((g, i) => (
            <Reveal as="li" key={g.title} className="flex flex-col bg-black p-6 md:p-[1.8vw]">
              <div className="flex items-baseline justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] md:text-[12px]">
                <span className="text-white/45">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-white/45">{g.note}</span>
              </div>
              <h3 className="type-heavy mt-5 text-[clamp(1.4rem,2vw,2rem)] leading-none">{g.title}</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.tools.map((t) => (
                  <li key={t} className="rounded-full border border-white/15 px-3 py-1 text-[13px] text-white/80 transition-colors hover:border-accent hover:text-accent">
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
          <Reveal as="li" data-st="learning" className="flex flex-col bg-[#120a0c] p-6 md:p-[1.8vw]">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-accent md:text-[12px]">
              <i aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              Currently learning
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {LEARNING.map((t) => (
                <li key={t} className="rounded-full border border-dashed border-accent/50 px-3 py-1 text-[13px] text-white/80">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-6 text-[13px] leading-snug text-white/50">Learning by building — see the Notes API and Chat With My Notes.</p>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
