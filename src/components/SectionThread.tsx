"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { THREAD } from "@/lib/thread/config";

export type Pt = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
export type ThreadShape = { d: string; nodes?: Pt[] };

/**
 * One section's piece of the pink thread (desktop only).
 *
 * `build` gets the section's size and a `box()` helper that measures any
 * element inside the section — in section coordinates and ignoring CSS
 * transforms, so reveal animations don't shift the thread — and returns an
 * SVG path (plus optional nodes that light up as the thread reaches them).
 *
 * The thread should start at the top centre and end at the bottom centre:
 * that's where the section above leaves off and the one below picks up.
 * It draws while the section's top moves from the bottom of the screen until
 * its bottom reaches the bottom of the screen — the same timing as the
 * gallery and contact threads, so the line never breaks. Going down the page
 * costs scroll; loops and sideways runs cost a little too, so they draw at a
 * steady pace instead of all at once.
 */
export default function SectionThread({
  build,
  behind = false,
}: {
  build: (ctx: { w: number; h: number; box: (el: Element | null) => Box | null }) => ThreadShape | null;
  /** draw behind the section's content (content must sit above z-0) */
  behind?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const [nodes, setNodes] = useState<Pt[]>([]);
  const glowId = useId().replace(/:/g, "");

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const section = svg?.parentElement;
    if (!svg || !path || !section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /** element box relative to the section, ignoring transforms */
    const box = (el: Element | null): Box | null => {
      if (!(el instanceof HTMLElement)) return null;
      let left = 0;
      let top = 0;
      for (let e: HTMLElement | null = el; e && e !== section; e = e.offsetParent as HTMLElement | null) {
        left += e.offsetLeft;
        top += e.offsetTop;
        if (e.offsetParent && !section.contains(e.offsetParent)) return null;
      }
      return { left, top, width: el.offsetWidth, height: el.offsetHeight, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
    };

    let total = 0;
    let lens: number[] = []; // sampled arc lengths
    let keys: number[] = []; // scroll "cost" up to each sample
    let nodeLens: number[] = [];

    const layout = () => {
      const desktop = window.innerWidth >= THREAD.mobileBreakpoint;
      const shape = desktop ? build({ w: section.offsetWidth, h: section.offsetHeight, box }) : null;
      if (!shape) {
        path.removeAttribute("d");
        total = 0;
        return;
      }
      path.setAttribute("d", shape.d);
      total = path.getTotalLength();
      path.style.strokeDasharray = `${total} ${total + 20}`;

      // cost = downward movement + a share of every px of thread
      lens = [];
      keys = [];
      let prev = path.getPointAtLength(0);
      let k = 0;
      const step = 6;
      for (let l = 0; l <= total + step; l += step) {
        const L = Math.min(l, total);
        const p = path.getPointAtLength(L);
        k += Math.max(0, p.y - prev.y) + 0.4 * Math.hypot(p.x - prev.x, p.y - prev.y);
        lens.push(L);
        keys.push(k);
        prev = p;
        if (L === total) break;
      }

      // where along the thread each node sits
      const ns = shape.nodes ?? [];
      nodeLens = ns.map((n) => {
        let best = 0;
        let bestD = Infinity;
        for (const L of lens) {
          const p = path.getPointAtLength(L);
          const d = Math.hypot(p.x - n.x, p.y - n.y);
          if (d < bestD) {
            bestD = d;
            best = L;
          }
        }
        return best;
      });
      setNodes((old) => (old.length === ns.length && old.every((o, i) => Math.abs(o.x - ns[i].x) < 0.5 && Math.abs(o.y - ns[i].y) < 0.5) ? old : ns));
    };

    const draw = (progress: number) => {
      if (!total) return;
      const target = progress * keys[keys.length - 1];
      let lo = 0;
      let hi = keys.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (keys[mid] < target) lo = mid + 1;
        else hi = mid;
      }
      const L = progress >= 1 ? total : lens[lo];
      path.style.strokeDashoffset = String(total - L);
      path.style.visibility = L > 0.5 ? "visible" : "hidden";
      nodeLens.forEach((nl, i) => nodeRefs.current[i]?.classList.toggle("is-lit", L >= nl - 1));
    };

    layout();
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom bottom",
      scrub: reduce ? false : true,
      onRefresh: (self) => {
        layout();
        draw(reduce ? 1 : self.progress);
      },
      onUpdate: (self) => draw(reduce ? 1 : self.progress),
    });
    draw(reduce ? 1 : st.progress);

    // late-loading fonts/images can move things: re-measure when the section resizes
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(section);

    return () => {
      st.kill();
      ro.disconnect();
    };
  }, [build]);

  return (
    <svg
      ref={svgRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible md:block ${behind ? "z-0" : "z-10"}`}
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        ref={pathRef}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={THREAD.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ visibility: "hidden" }}
      />
      {nodes.map((n, i) => (
        <g
          key={i}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          className="thread-node"
          transform={`translate(${n.x} ${n.y})`}
        >
          <circle className="glow" r={22} fill={`url(#${glowId})`} />
          <circle className="ring" r={7} fill="var(--beige)" stroke="var(--accent)" strokeWidth={1.8} />
          <circle className="core" r={2.6} fill="var(--accent)" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- small path helpers ---------- */

const f = (n: number) => Math.round(n * 10) / 10;
export const M = (p: Pt) => `M${f(p.x)},${f(p.y)}`;
export const L = (p: Pt) => ` L${f(p.x)},${f(p.y)}`;
/** cubic from the current point to `to`, leaving vertically/horizontally as asked */
export const C = (a: Pt, b: Pt, to: Pt) => ` C${f(a.x)},${f(a.y)} ${f(b.x)},${f(b.y)} ${f(to.x)},${f(to.y)}`;
export const Q = (c: Pt, to: Pt) => ` Q${f(c.x)},${f(c.y)} ${f(to.x)},${f(to.y)}`;
