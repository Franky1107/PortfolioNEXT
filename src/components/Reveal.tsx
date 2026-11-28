"use client";

import { useEffect, useRef } from "react";

/**
 * Fades + lifts its children in the first time they scroll into view.
 * Content is visible by default (no JS, crawlers, reduced motion) — the
 * hidden start state is only applied once this has mounted.
 */
export default function Reveal({
  children,
  className = "",
  as: Tag = "div",
  ...rest
}: { children: React.ReactNode; className?: string; as?: "div" | "li" | "ol" | "ul" } & Record<`data-${string}`, string>) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen
    el.classList.add("reveal-wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.remove("reveal-wait");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as React.Ref<never>} className={`reveal ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
