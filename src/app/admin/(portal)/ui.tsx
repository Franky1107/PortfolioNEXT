// Shared bits for the dark admin portal pages.
export const card = "rounded-2xl border border-white/10 bg-white/[0.03]";
export const label = "font-mono text-[11px] uppercase tracking-[0.14em] text-white/50";

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {sub && <p className={label}>{sub}</p>}
        <h1 className="type-heavy mt-2 text-[clamp(2.2rem,5vw,3.4rem)] uppercase leading-none">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export const istDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
