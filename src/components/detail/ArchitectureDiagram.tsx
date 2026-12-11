"use client";

import { m, useInView, useReducedMotion, type Variants } from "framer-motion";
import { useId, useRef } from "react";
import type { DiagramDefinition, DiagramEdge, DiagramNode, DiagramSide } from "@/data/diagrams/types";
import { charsPerLine, LINE, wrap } from "@/lib/diagramText";

const DEFAULT_WIDTH = 150;
const CORNER_RADIUS = 10;
/** Line height of a box label that is split over more than one line with "\n". */
const LABEL_LINE = 18;
/** How far a same-side route travels outside the boxes before turning back. */
const AROUND_GAP = 32;

type Point = { x: number; y: number };
type Anchor = "start" | "middle" | "end";

type NodeBox = { node: DiagramNode; w: number; h: number; label: string[]; sub: string[] };

type RoutedEdge = DiagramEdge & {
  key: string;
  d: string;
  start: Point;
  end: Point;
  startAngle: number;
  endAngle: number;
  length: number;
  labelLines: string[];
  labelPoint?: Point & { anchor: Anchor };
};

function measure(node: DiagramNode): NodeBox {
  const w = node.width ?? DEFAULT_WIDTH;
  const label = node.label.split("\n");
  const sub = node.sublabel ? wrap(node.sublabel, charsPerLine(w)) : [];
  const extra = (label.length - 1) * LABEL_LINE;
  const h = node.height ?? (sub.length === 0 ? 56 : 46 + sub.length * LINE) + extra;
  return { node, w, h, label, sub };
}

function anchorPoint({ node, w, h }: NodeBox, side: DiagramSide, offset = 0): Point {
  switch (side) {
    case "top":
      return { x: node.x + offset, y: node.y - h / 2 };
    case "bottom":
      return { x: node.x + offset, y: node.y + h / 2 };
    case "left":
      return { x: node.x - w / 2, y: node.y + offset };
    case "right":
      return { x: node.x + w / 2, y: node.y + offset };
  }
}

function autoSides(from: DiagramNode, to: DiagramNode): [DiagramSide, DiagramSide] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}

const horizontal = (side: DiagramSide) => side === "left" || side === "right";

/**
 * When two facing boxes overlap along the line's cross axis, use a single straight line
 * through the shared span instead of an elbow.
 */
function alignFacing(from: NodeBox, to: NodeBox, fromSide: DiagramSide, toSide: DiagramSide, start: Point, end: Point) {
  const vertical =
    (fromSide === "bottom" && toSide === "top") || (fromSide === "top" && toSide === "bottom");
  const sideways =
    (fromSide === "right" && toSide === "left") || (fromSide === "left" && toSide === "right");
  if (!vertical && !sideways) return;

  const axis = vertical ? "x" : "y";
  const half = (box: NodeBox) => (vertical ? box.w : box.h) / 2;
  const lo = Math.max(from.node[axis] - half(from), to.node[axis] - half(to)) + 14;
  const hi = Math.min(from.node[axis] + half(from), to.node[axis] + half(to)) - 14;
  if (lo > hi) return;

  const within = (value: number) => value >= lo && value <= hi;
  const shared = within(from.node[axis]) ? from.node[axis] : within(to.node[axis]) ? to.node[axis] : (lo + hi) / 2;
  start[axis] = shared;
  end[axis] = shared;
}

/** Orthogonal route: straight, one corner, an elbow through the middle, or around the outside. */
function route(start: Point, startSide: DiagramSide, end: Point, endSide: DiagramSide): Point[] {
  if (startSide === endSide) {
    switch (startSide) {
      case "right": {
        const x = Math.max(start.x, end.x) + AROUND_GAP;
        return [start, { x, y: start.y }, { x, y: end.y }, end];
      }
      case "left": {
        const x = Math.min(start.x, end.x) - AROUND_GAP;
        return [start, { x, y: start.y }, { x, y: end.y }, end];
      }
      case "top": {
        const y = Math.min(start.y, end.y) - AROUND_GAP;
        return [start, { x: start.x, y }, { x: end.x, y }, end];
      }
      case "bottom": {
        const y = Math.max(start.y, end.y) + AROUND_GAP;
        return [start, { x: start.x, y }, { x: end.x, y }, end];
      }
    }
  }

  const startH = horizontal(startSide);
  const endH = horizontal(endSide);
  if (startH && endH) {
    if (start.y === end.y) return [start, end];
    const midX = (start.x + end.x) / 2;
    return [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
  }
  if (!startH && !endH) {
    if (start.x === end.x) return [start, end];
    const midY = (start.y + end.y) / 2;
    return [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end];
  }
  return startH ? [start, { x: end.x, y: start.y }, end] : [start, { x: start.x, y: end.y }, end];
}

function distance(a: Point, b: Point) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function toward(from: Point, to: Point, by: number): Point {
  const length = distance(from, to) || 1;
  return { x: from.x + ((to.x - from.x) / length) * by, y: from.y + ((to.y - from.y) / length) * by };
}

/** SVG path through the points, with rounded corners. */
function roundedPath(points: Point[]): string {
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [prev, corner, next] = [points[i - 1], points[i], points[i + 1]];
    const r = Math.min(CORNER_RADIUS, distance(prev, corner) / 2, distance(corner, next) / 2);
    const a = toward(corner, prev, r);
    const b = toward(corner, next, r);
    d += ` L ${a.x} ${a.y} Q ${corner.x} ${corner.y} ${b.x} ${b.y}`;
  }
  const last = points[points.length - 1];
  return `${d} L ${last.x} ${last.y}`;
}

/** Puts the label beside vertical segments and above horizontal ones. Returns the first line's baseline. */
function labelFor(points: Point[], lines: number): Point & { anchor: Anchor } {
  const [a, b] = points.length === 4 ? [points[1], points[2]] : [points[0], points[1]];
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  if (a.x === b.x) return { x: mid.x + 10, y: mid.y + 4 - ((lines - 1) * LINE) / 2, anchor: "start" };
  return { x: mid.x, y: mid.y - 10 - (lines - 1) * LINE, anchor: "middle" };
}

const angleOf = (from: Point, to: Point) => (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;

function routeEdges(diagram: DiagramDefinition, boxes: Map<string, NodeBox>): RoutedEdge[] {
  return diagram.edges.flatMap((edge, index) => {
    const from = boxes.get(edge.from);
    const to = boxes.get(edge.to);
    if (!from || !to) return [];

    const [autoFrom, autoTo] = autoSides(from.node, to.node);
    const fromSide = edge.fromSide ?? autoFrom;
    const toSide = edge.toSide ?? autoTo;
    const start = anchorPoint(from, fromSide, edge.fromOffset);
    const end = anchorPoint(to, toSide, edge.toOffset);
    if (edge.fromOffset === undefined && edge.toOffset === undefined) {
      alignFacing(from, to, fromSide, toSide, start, end);
    }

    const points = route(start, fromSide, end, toSide);
    const labelLines = edge.label ? edge.label.split("\n") : [];
    const length = points.slice(1).reduce((sum, point, i) => sum + distance(points[i], point), 0);

    return [
      {
        ...edge,
        key: `${edge.from}-${edge.to}-${index}`,
        d: roundedPath(points),
        start,
        end,
        startAngle: angleOf(points[1], points[0]),
        endAngle: angleOf(points[points.length - 2], points[points.length - 1]),
        length,
        labelLines,
        labelPoint: edge.label
          ? edge.labelAt
            ? { ...edge.labelAt, anchor: edge.labelAt.anchor ?? "middle" }
            : labelFor(points, labelLines.length)
          : undefined,
      },
    ];
  });
}

function describe(diagram: DiagramDefinition): string {
  const names = new Map<string, string>(diagram.nodes.map((node) => [node.id, node.label.replace(/\n/g, " ")]));
  for (const group of diagram.groups ?? []) if (group.id) names.set(group.id, group.label);
  const flows = diagram.edges
    .map((edge) => {
      const link = edge.bidirectional
        ? `${names.get(edge.from)} and ${names.get(edge.to)}`
        : `${names.get(edge.from)} to ${names.get(edge.to)}`;
      return `${link}${edge.label ? ` (${edge.label.replace(/\n/g, ", ")})` : ""}`;
    })
    .join("; ");
  const key = diagram.nodes.filter((node) => node.highlight).map((node) => node.label.replace(/\n/g, " "));
  return [
    diagram.description,
    key.length ? `Key component: ${key.join(", ")}.` : "",
    `Connections: ${flows}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

function Arrowhead({ at, angle }: { at: Point; angle: number }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${angle})`}>
      <path
        d="M -9 -5 L 0 0 L -9 5"
        fill="none"
        className="stroke-accent"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function FlowDot({ path, duration, reverse = false }: { path: string; duration: number; reverse?: boolean }) {
  return (
    <g>
      <circle r={7} className="fill-accent" opacity={0.18} />
      <circle r={3} className="fill-accent" />
      <animateMotion
        dur={`${duration.toFixed(2)}s`}
        repeatCount="indefinite"
        path={path}
        {...(reverse ? { keyPoints: "1;0", keyTimes: "0;1", calcMode: "linear" } : {})}
      />
    </g>
  );
}

/**
 * Draws an architecture diagram defined as data: rounded boxes joined by arrows.
 * Lines draw in when the diagram scrolls into view, then dots travel along them to show
 * data flow. With reduced motion, the finished diagram appears without animation.
 */
export function ArchitectureDiagram({ diagram }: { diagram: DiagramDefinition }) {
  const uid = useId();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduceMotion = useReducedMotion() === true;
  const show = inView || reduceMotion;

  const boxes = new Map(diagram.nodes.map((node) => [node.id, measure(node)]));
  // Groups with an id can be edge endpoints: their outline acts as the box.
  for (const group of diagram.groups ?? []) {
    if (!group.id) continue;
    boxes.set(group.id, {
      node: { id: group.id, label: group.label, x: group.x + group.width / 2, y: group.y + group.height / 2 },
      w: group.width,
      h: group.height,
      label: [group.label],
      sub: [],
    });
  }
  const edges = routeEdges(diagram, boxes);

  const nodeStagger = Math.min(0.07, 0.9 / Math.max(1, diagram.nodes.length));
  const edgesStart = diagram.nodes.length * nodeStagger + 0.1;
  const edgeStagger = Math.min(0.18, 1.6 / Math.max(1, edges.length));
  const drawDuration = 0.9;
  const flowStart = edgesStart + edges.length * edgeStagger + drawDuration;

  const fade: Variants = {
    hidden: { opacity: 0 },
    visible: (delay: number) => ({
      opacity: 1,
      transition: { duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : delay },
    }),
  };
  const draw: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (delay: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: reduceMotion
        ? { duration: 0 }
        : { pathLength: { duration: drawDuration, delay, ease: "easeInOut" }, opacity: { duration: 0.01, delay } },
    }),
  };
  const state = show ? "visible" : "hidden";

  return (
    <div
      ref={ref}
      role="region"
      aria-label={`${diagram.title} (scrolls sideways on small screens)`}
      tabIndex={0}
      className="tone-olive overflow-x-auto rounded-2xl bg-bg bg-dots text-fg [scrollbar-width:thin]"
    >
      <svg
        viewBox={`0 0 ${diagram.width} ${diagram.height}`}
        role="img"
        aria-labelledby={`${uid}-title ${uid}-desc`}
        className="block h-auto w-full"
        style={{ minWidth: diagram.minWidth ?? Math.max(680, Math.round(diagram.width * 0.8)) }}
      >
        <title id={`${uid}-title`}>{diagram.title}</title>
        <desc id={`${uid}-desc`}>{describe(diagram)}</desc>

        {/* Groups (lanes), drawn behind everything else */}
        {diagram.groups?.map((group) => {
          const right = group.labelAlign === "right";
          const labelX = right ? group.x + group.width - 16 : group.x + 16;
          const anchor = right ? "end" : "start";
          return (
            <m.g key={`${group.label}-${group.x}-${group.y}`} variants={fade} custom={0} initial="hidden" animate={state}>
              <rect
                x={group.x}
                y={group.y}
                width={group.width}
                height={group.height}
                rx={22}
                className={group.tone === "queue" ? "stroke-accent" : "stroke-muted"}
                style={{
                  fill: `color-mix(in oklab, var(--color-accent) ${group.tone === "queue" ? 8 : 4}%, transparent)`,
                }}
                strokeOpacity={group.tone === "queue" ? 0.7 : 0.45}
                strokeWidth={1}
                strokeDasharray={group.tone === "queue" ? "5 4" : "4 6"}
              />
              <text
                x={labelX}
                y={group.y + 24}
                textAnchor={anchor}
                className="fill-accent-ink font-mono text-[11px] font-bold uppercase"
                letterSpacing={1.6}
              >
                {group.label}
              </text>
              {group.sublabel && (
                <text x={labelX} y={group.y + 40} textAnchor={anchor} className="fill-muted font-mono text-[11.5px]">
                  {group.sublabel}
                </text>
              )}
            </m.g>
          );
        })}

        {/* Edges */}
        {edges.map((edge, index) => {
          const delay = edgesStart + index * edgeStagger;
          const arrowDelay = delay + drawDuration * 0.85;
          return (
            <g key={edge.key}>
              {edge.dashed ? (
                <m.path
                  d={edge.d}
                  fill="none"
                  className="stroke-accent"
                  strokeWidth={1.4}
                  strokeDasharray="6 5"
                  variants={fade}
                  custom={delay}
                  initial="hidden"
                  animate={state}
                />
              ) : (
                <m.path
                  d={edge.d}
                  fill="none"
                  className="stroke-accent"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  variants={draw}
                  custom={delay}
                  initial="hidden"
                  animate={state}
                />
              )}
              <m.g variants={fade} custom={arrowDelay} initial="hidden" animate={state}>
                <Arrowhead at={edge.end} angle={edge.endAngle} />
                {edge.bidirectional && <Arrowhead at={edge.start} angle={edge.startAngle} />}
              </m.g>
              {edge.labelPoint && (
                <m.text
                  x={edge.labelPoint.x}
                  y={edge.labelPoint.y}
                  textAnchor={edge.labelPoint.anchor}
                  className="fill-muted font-mono text-[11.5px]"
                  style={{ stroke: "var(--bg)", paintOrder: "stroke" }}
                  strokeWidth={5}
                  strokeLinejoin="round"
                  variants={fade}
                  custom={delay + drawDuration * 0.5}
                  initial="hidden"
                  animate={state}
                >
                  {edge.labelLines.map((line, i) => (
                    <tspan key={i} x={edge.labelPoint?.x} dy={i === 0 ? 0 : LINE}>
                      {line}
                    </tspan>
                  ))}
                </m.text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {diagram.nodes.map((node, index) => {
          const { w, h, label, sub } = boxes.get(node.id) as NodeBox;
          const left = node.x - w / 2;
          const top = node.y - h / 2;
          const kind = node.kind ?? "service";
          const labelExtra = (label.length - 1) * LABEL_LINE;
          const labelY = node.y - (15 + labelExtra + sub.length * LINE) / 2 + 12;
          const fill = node.highlight
            ? "color-mix(in oklab, var(--color-accent) 18%, var(--surface-2))"
            : kind === "queue"
              ? "color-mix(in oklab, var(--color-accent) 10%, var(--surface-2))"
              : "var(--surface-2)";

          return (
            <m.g key={node.id} variants={fade} custom={index * nodeStagger} initial="hidden" animate={state}>
              {node.highlight && (
                <rect
                  x={left - 7}
                  y={top - 7}
                  width={w + 14}
                  height={h + 14}
                  rx={20}
                  fill="none"
                  className="stroke-accent motion-safe:animate-pulse"
                  strokeOpacity={0.4}
                  strokeWidth={1}
                />
              )}
              {kind === "decision" ? (
                // A diamond inscribed in the box: its points sit on the sides' midpoints,
                // which are exactly where edges attach.
                <path
                  d={`M ${node.x} ${top} L ${left + w} ${node.y} L ${node.x} ${top + h} L ${left} ${node.y} Z`}
                  style={{ fill }}
                  className="stroke-accent"
                  strokeOpacity={node.highlight ? 1 : 0.85}
                  strokeWidth={node.highlight ? 2 : 1.25}
                  strokeLinejoin="round"
                  strokeDasharray={node.dashed ? "5 4" : undefined}
                />
              ) : (
                <rect
                  x={left}
                  y={top}
                  width={w}
                  height={h}
                  rx={14}
                  style={{ fill }}
                  className={kind === "external" && !node.highlight ? "stroke-muted" : "stroke-accent"}
                  strokeOpacity={node.highlight ? 1 : kind === "external" ? 0.6 : 0.85}
                  strokeWidth={node.highlight ? 2 : 1.25}
                  strokeDasharray={kind === "queue" || node.dashed ? "5 4" : undefined}
                />
              )}
              {kind === "store" && (
                <line
                  x1={left + 1}
                  x2={left + w - 1}
                  y1={top + 12}
                  y2={top + 12}
                  className="stroke-accent"
                  strokeOpacity={0.5}
                  strokeWidth={1}
                />
              )}
              <text x={node.x} y={labelY} textAnchor="middle" className="fill-fg font-display text-[15px] font-semibold">
                {label.map((line, i) => (
                  <tspan key={i} x={node.x} dy={i === 0 ? 0 : LABEL_LINE}>
                    {line}
                  </tspan>
                ))}
              </text>
              {sub.length > 0 && (
                <text
                  x={node.x}
                  y={labelY + labelExtra + 16}
                  textAnchor="middle"
                  className="fill-muted font-mono text-[11.5px]"
                >
                  {sub.map((line, i) => (
                    <tspan key={i} x={node.x} dy={i === 0 ? 0 : LINE}>
                      {line}
                    </tspan>
                  ))}
                </text>
              )}
              {node.highlight && (
                <g transform={`translate(${left + w - 34} ${top})`}>
                  <rect x={-22} y={-9} width={44} height={18} rx={9} className="fill-accent" />
                  <text
                    y={3.5}
                    textAnchor="middle"
                    className="fill-accent-contrast font-mono text-[9.5px] font-bold"
                    letterSpacing={1.5}
                  >
                    KEY
                  </text>
                </g>
              )}
            </m.g>
          );
        })}

        {/* Data-flow dots, started once the lines have drawn in */}
        {show &&
          !reduceMotion &&
          edges.map((edge) => {
            const duration = Math.max(1.4, edge.length / 110);
            return (
              <m.g
                key={`dot-${edge.key}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: flowStart }}
              >
                <FlowDot path={edge.d} duration={duration} />
                {edge.bidirectional && <FlowDot path={edge.d} duration={duration * 1.15} reverse />}
              </m.g>
            );
          })}
      </svg>
    </div>
  );
}
