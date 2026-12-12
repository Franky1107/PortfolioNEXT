import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin portal", robots: { index: false, follow: false } };

/** Bare wrapper: the login page and the portal (see (portal)/layout.tsx) style themselves. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
