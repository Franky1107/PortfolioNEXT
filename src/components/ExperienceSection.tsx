import Reveal from "./Reveal";
import { ExperienceThread } from "./SectionThreads";

/** EXPERIENCE — internships and education, newest first (from the resume). */
type Entry = { when: string; role: string; org: string; place: string; status: "OK" | "IN PROGRESS"; points: string[] };

const ENTRIES: Entry[] = [
  {
    when: "Dec 2025 — May 2026",
    role: "Winternship Trainee",
    org: "Infosys",
    place: "Remote",
    status: "OK",
    points: [
      "Hands-on training in data engineering and software development, focused on real-world problems.",
      "Built data processing workflows and mini-projects on structured datasets: transformation, validation and basic analytics.",
      "Worked in an Agile setup with version control and collaborative development.",
    ],
  },
  {
    when: "May 2025 — Jul 2025",
    role: "Software Developer Intern",
    org: "SquidSquare Pvt Ltd",
    place: "Bhubaneswar",
    status: "OK",
    points: [
      "Built AI Summarizer Pro — a Chrome extension and web app that summarises text, webpages and documents.",
      "Combined LLMs with extractive summarisation; used by 200+ users.",
      "Implemented JWT authentication and MongoDB Atlas for secure, scalable data handling.",
    ],
  },
  {
    when: "→ 2026",
    role: "B.Tech, Computer Science & Engineering",
    org: "Kalinga Institute of Industrial Technology (KIIT)",
    place: "Bhubaneswar",
    status: "IN PROGRESS",
    points: ["CGPA 8.61.", "Smart India Hackathon participant; led the basketball team at national level."],
  },
];

export default function ExperienceSection() {
  return (
    <section id="experience" className="relative border-t border-white/10 bg-beige px-5 py-20 text-[#1a0f0a] md:px-[3vw] md:py-[7vw]">
      {/* the thread is the timeline's spine; a node lights up at each entry */}
      <ExperienceThread />
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent md:text-[12px]">( Experience )</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1a0f0a]/50 md:text-[12px]">tail -f ~/career.log</p>
      </div>

      <Reveal>
        <h2 className="type-heavy mt-6 text-[clamp(2.2rem,5vw,4.6rem)] uppercase leading-[0.92] md:mt-[3vw]">
          Where I’ve
          <br />
          been running.
        </h2>
      </Reveal>

      <ol data-ex="list" className="mt-12 border-t border-[#1a0f0a]/15 md:mt-[5vw]">
        {ENTRIES.map((e) => (
          <Reveal
            as="li"
            data-ex="item"
            key={e.role + e.org}
            className="grid grid-cols-1 gap-3 border-b border-[#1a0f0a]/15 py-8 md:grid-cols-[minmax(0,0.55fr)_minmax(0,1.3fr)_9.5rem] md:gap-[3vw] md:py-[2.4vw]"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-[#1a0f0a]/60 md:pt-2">{e.when}</p>
            <div>
              <h3 className="type-heavy text-[clamp(1.4rem,2.2vw,2.1rem)] leading-tight">{e.role}</h3>
              <p className="mt-1 text-[15px] text-[#1a0f0a]/70">
                @ {e.org} · {e.place}
              </p>
              <ul className="mt-4 flex flex-col gap-2 border-l-2 border-accent/60 pl-4 text-[14px] leading-relaxed text-[#1a0f0a]/80 md:text-[15px]">
                {e.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
            <p className={`self-start font-mono text-[12px] uppercase tracking-[0.1em] md:pt-2 md:text-right ${e.status === "OK" ? "text-[#1a0f0a]/50" : "text-accent"}`}>
              [{e.status}]
            </p>
          </Reveal>
        ))}
      </ol>

      <p data-ex="row" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[12px] uppercase tracking-[0.12em]">
        <a href="/resume.pdf" target="_blank" rel="noreferrer" className="border-b-2 border-[#1a0f0a] pb-1 hover:border-accent hover:text-accent">
          Full resume (PDF) ↗
        </a>
        <span className="inline-flex items-center gap-3 text-[#1a0f0a]/70">
          <i aria-hidden className="status-dot" />
          Open to full-time data &amp; software engineering roles
        </span>
      </p>
    </section>
  );
}
