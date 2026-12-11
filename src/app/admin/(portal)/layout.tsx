import { Suspense } from "react";
import PortalNav, { NavView } from "./PortalNav";

/** The admin portal shell: sidebar on desktop, bottom tab bar on phones. */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100svh] md:flex">
      <Suspense fallback={<NavView path="" />}>
        <PortalNav />
      </Suspense>
      <main className="min-w-0 flex-1 px-5 pb-28 pt-6 md:px-10 md:pb-16 md:pt-10">{children}</main>
    </div>
  );
}
