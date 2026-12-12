type Link = { label: string; href: string };

const newTab = (href: string) => (/\.pdf$|^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {});

/** The centre menu pill in the desktop header. */
export default function MenuIsland({ links }: { links: Link[] }) {
  return (
    <ul className="menu-island flex items-center gap-1">
      {links.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            {...newTab(l.href)}
            className="block rounded-full px-4 py-1.5 text-[14px] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
