"use client";

import SectionThread, { C, L, M, Q, type Box, type Pt, type ThreadShape } from "./SectionThread";

type Ctx = { w: number; h: number; box: (el: Element | null) => Box | null };
const q = (sel: string) => document.querySelector(sel);

/**
 * Open loop round a box: enters along the bottom edge going right, goes once
 * round (up the right side, back along the top, down the left side) and stops
 * at the left side just above the bottom — so the thread can carry straight on
 * down, crossing the line it came in on, like a tied knot.
 */
function loop(b: Box, pad: number, r: number) {
  const l = b.left - pad;
  const t = b.top - pad;
  const rt = b.right + pad;
  const bt = b.bottom + pad;
  return {
    l,
    bt,
    d:
      L({ x: rt - r, y: bt }) +
      Q({ x: rt, y: bt }, { x: rt, y: bt - r }) +
      L({ x: rt, y: t + r }) +
      Q({ x: rt, y: t }, { x: rt - r, y: t }) +
      L({ x: l + r, y: t }) +
      Q({ x: l, y: t }, { x: l, y: t + r }) +
      L({ x: l, y: bt - r }),
  };
}

/* ---------------------------------------------------------------------------
 * STACK — top centre → over into the gutter beside the heading → down the
 * gutter → under the grid → a loop around "Currently learning" (the thread
 * crosses itself there, like a knot) → bottom centre.
 * ------------------------------------------------------------------------- */
function buildStack({ w, h, box }: Ctx): ThreadShape | null {
  const head = box(q("[data-st=head]"));
  const grid = box(q("[data-st=grid]"));
  const learn = box(q("[data-st=learning]"));
  if (!head || !grid || !learn) return null;
  const cx = w / 2;
  const gx = (head.right + grid.left) / 2; // the gutter
  const lp = loop(learn, 14, 22);
  const below = lp.bt; // the run under the grid sits on the loop's bottom edge
  const bend = Math.min(90, grid.top * 0.6);
  const drop = h - below; // space left under the grid

  const d =
    M({ x: cx, y: 0 }) +
    C({ x: cx, y: bend }, { x: gx, y: grid.top - bend * 0.9 }, { x: gx, y: grid.top + 20 }) + // swing into the gutter
    L({ x: gx, y: below - 70 }) +
    C({ x: gx, y: below - 20 }, { x: gx + 30, y: below }, { x: gx + 80, y: below }) + // turn under the grid
    lp.d + // once round "Currently learning"…
    C({ x: lp.l, y: below + drop * 0.45 }, { x: cx, y: h - drop * 0.5 }, { x: cx, y: h }); // …straight down across the run (the knot), to bottom centre
  return { d };
}

/* ---------------------------------------------------------------------------
 * EXPERIENCE — the thread is the timeline's spine: top centre → across above
 * the list → down between the dates and the roles, lighting a node at every
 * entry → around the resume line → bottom centre.
 * ------------------------------------------------------------------------- */
function buildExperience({ w, h, box }: Ctx): ThreadShape | null {
  const list = box(q("[data-ex=list]"));
  const items = [...document.querySelectorAll("[data-ex=item]")];
  const row = box(q("[data-ex=row]"));
  if (!list || !items.length || !row) return null;
  const first = items[0];
  const date = box(first.children[0]);
  const body = box(first.children[1]);
  if (!date || !body) return null;
  const spine = (date.right + body.left) / 2; // the gap between the dates and the roles
  const cx = w / 2;

  // a node level with each role title
  const nodes: Pt[] = items.map((li) => {
    const role = box(li.children[1]?.children[0] ?? null);
    const b = box(li);
    return { x: spine, y: role ? role.top + role.height / 2 : (b?.top ?? 0) + 40 };
  });

  // the resume / open-to-work row: go round its right end
  const rowRight = Math.max(...[...(q("[data-ex=row]")?.children ?? [])].map((c) => box(c)?.right ?? 0));
  const ax = Math.max(rowRight + 48, cx + 60);
  const afterList = list.bottom + 16;
  const top = list.top - 34;

  const d =
    M({ x: cx, y: 0 }) +
    L({ x: cx, y: top - 70 }) +
    C({ x: cx, y: top - 10 }, { x: cx - 40, y: top }, { x: (cx + spine) / 2, y: top }) + // turn left above the list
    C({ x: spine + 40, y: top }, { x: spine, y: top + 6 }, { x: spine, y: list.top + 30 }) + // into the spine
    L({ x: spine, y: list.bottom - 30 }) +
    C({ x: spine, y: afterList }, { x: spine + 40, y: afterList }, { x: spine + 120, y: afterList }) + // out along the last line
    L({ x: ax - 40, y: afterList }) +
    C({ x: ax, y: afterList }, { x: ax, y: afterList + 10 }, { x: ax, y: row.top + row.height / 2 }) + // round the resume row
    C({ x: ax, y: row.bottom + 30 }, { x: cx, y: h - 60 }, { x: cx, y: h });
  return { d, nodes };
}

/* ---------------------------------------------------------------------------
 * WRITING — top centre → one curl above the cards → behind the cards → bottom centre.
 * ------------------------------------------------------------------------- */
function buildWriting({ w, h, box }: Ctx): ThreadShape | null {
  const grid = box(q("[data-wr=grid]"));
  if (!grid) return null;
  const cx = w / 2;
  const y = grid.top - 70; // centre of the curl
  const r = 26;
  const d =
    M({ x: cx, y: 0 }) +
    L({ x: cx, y: y - r * 2 }) +
    C({ x: cx, y: y }, { x: cx + r * 1.6, y: y + r }, { x: cx + r, y: y - r * 0.6 }) +
    C({ x: cx + r * 0.6, y: y - r * 1.8 }, { x: cx - r * 1.2, y: y - r }, { x: cx, y: y + r * 1.4 }) +
    L({ x: cx, y: h });
  return { d };
}

export const StackThread = () => <SectionThread build={buildStack} />;
export const ExperienceThread = () => <SectionThread build={buildExperience} />;
export const WritingThread = () => <SectionThread build={buildWriting} behind />;
