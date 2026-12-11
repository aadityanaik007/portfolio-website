"use client";

import { useEffect, useRef, useState } from "react";

export type NotchShape = "tab-bottom-right" | "tab-top-left" | "tab-top-center";

type NotchedFrameProps = {
  shape: NotchShape;
  /** Width of the tab, in px. */
  tabWidth?: number;
  /** How far the tab steps out from the main edge, in px. */
  tabDepth?: number;
  /** Horizontal run of the diagonal step, in px. */
  slant?: number;
  radius?: number;
  /** Classes for the drawn path, e.g. "fill-surface stroke-line". */
  className?: string;
};

type Point = [number, number];

function outline(shape: NotchShape, w: number, h: number, tab: number, depth: number, slant: number): Point[] {
  switch (shape) {
    case "tab-bottom-right":
      // Main body ends `depth` above the bottom; the tab at the bottom-right reaches the edge.
      return [[0, 0], [w, 0], [w, h], [w - tab, h], [w - tab - slant, h - depth], [0, h - depth]];
    case "tab-top-left":
      return [[0, 0], [tab, 0], [tab + slant, depth], [w, depth], [w, h], [0, h]];
    case "tab-top-center": {
      const left = (w - tab) / 2;
      return [[0, depth], [left - slant, depth], [left, 0], [left + tab, 0], [left + tab + slant, depth], [w, depth], [w, h], [0, h]];
    }
  }
}

/** Closed path through the points with rounded corners. */
function roundedPath(points: Point[], radius: number): string {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const corner = points[i];
    const next = points[(i + 1) % n];
    const toPrev = Math.hypot(prev[0] - corner[0], prev[1] - corner[1]);
    const toNext = Math.hypot(next[0] - corner[0], next[1] - corner[1]);
    const r = Math.min(radius, toPrev / 2, toNext / 2);
    const a: Point = [corner[0] + ((prev[0] - corner[0]) / toPrev) * r, corner[1] + ((prev[1] - corner[1]) / toPrev) * r];
    const b: Point = [corner[0] + ((next[0] - corner[0]) / toNext) * r, corner[1] + ((next[1] - corner[1]) / toNext) * r];
    d += `${i === 0 ? "M" : "L"}${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${corner[0]} ${corner[1]} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

/**
 * Draws a card outline with a stepped "folder tab", sized to its parent (which needs
 * `relative`). The path is filled and stroked through `className`, so the parent itself
 * should have no background or border.
 */
export function NotchedFrame({
  shape,
  tabWidth = 180,
  tabDepth = 34,
  slant = 30,
  radius = 12,
  className = "fill-surface stroke-line",
}: NotchedFrameProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const observer = new ResizeObserver(() => setSize({ w: parent.offsetWidth, h: parent.offsetHeight }));
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  const inset = 0.5; // keep the 1px stroke crisp and inside the box
  const d =
    size && size.w > 0 && size.h > 0
      ? roundedPath(
          outline(shape, size.w - inset * 2, size.h - inset * 2, Math.min(tabWidth, size.w * 0.6), tabDepth, slant).map(
            ([x, y]) => [x + inset, y + inset] as Point,
          ),
          radius,
        )
      : "";

  return (
    <svg ref={ref} aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible">
      {d && <path d={d} strokeWidth={1} className={`transition-[stroke,fill] duration-300 ${className}`} />}
    </svg>
  );
}
