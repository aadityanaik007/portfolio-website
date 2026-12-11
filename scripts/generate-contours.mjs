/**
 * Generates public/contours.svg: topographic contour lines used as section backgrounds.
 *
 * A smooth random height field (Gaussian hills plus long waves) is sampled on a grid,
 * contour lines are traced with marching squares, chained into polylines, simplified
 * and drawn as smooth curves. Each seed becomes a <symbol> that pages reference with
 * <use href="/contours.svg#contours-a">, so the art is downloaded once and cached.
 *
 * Run: node scripts/generate-contours.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WIDTH = 1600;
const HEIGHT = 1000;
const STEP = 10; // grid spacing in diagram units
const LEVELS = 14; // contour lines per field
const SIMPLIFY = 2.2; // Douglas-Peucker tolerance
const MIN_POINTS = 6; // drop tiny fragments
const SEEDS = { "contours-a": 7, "contours-b": 23 };

/** Small deterministic PRNG (mulberry32), so the art is reproducible. */
function random(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function heightField(seed) {
  const r = random(seed);
  const hills = Array.from({ length: 18 }, () => ({
    x: r() * WIDTH,
    y: r() * HEIGHT,
    a: (r() < 0.45 ? -1 : 1) * (0.5 + r()),
    s: 85 + r() * 175,
  }));
  const waves = Array.from({ length: 4 }, () => ({
    fx: (r() * 2 - 1) * 0.005,
    fy: (r() * 2 - 1) * 0.005,
    p: r() * Math.PI * 2,
    a: 0.08 + r() * 0.12,
  }));
  return (x, y) => {
    let v = 0;
    for (const h of hills) {
      const dx = x - h.x;
      const dy = y - h.y;
      v += h.a * Math.exp(-(dx * dx + dy * dy) / (2 * h.s * h.s));
    }
    for (const w of waves) v += w.a * Math.sin(x * w.fx + y * w.fy + w.p);
    return v;
  };
}

/** Marching squares for one level: returns chained polylines. */
function trace(grid, nx, ny, level) {
  const points = new Map();
  const links = new Map();
  const value = (i, j) => grid[j * nx + i];

  function edgePoint(key, ax, ay, bx, by) {
    if (!points.has(key)) {
      const a = value(ax, ay);
      const b = value(bx, by);
      const t = (level - a) / (b - a || 1e-9);
      points.set(key, [(ax + (bx - ax) * t) * STEP, (ay + (by - ay) * t) * STEP]);
    }
    return key;
  }

  function link(a, b) {
    if (!links.has(a)) links.set(a, []);
    if (!links.has(b)) links.set(b, []);
    links.get(a).push(b);
    links.get(b).push(a);
  }

  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const tl = value(i, j) > level ? 8 : 0;
      const tr = value(i + 1, j) > level ? 4 : 0;
      const br = value(i + 1, j + 1) > level ? 2 : 0;
      const bl = value(i, j + 1) > level ? 1 : 0;
      const code = tl | tr | br | bl;
      if (code === 0 || code === 15) continue;

      const top = () => edgePoint(`h${i},${j}`, i, j, i + 1, j);
      const bottom = () => edgePoint(`h${i},${j + 1}`, i, j + 1, i + 1, j + 1);
      const left = () => edgePoint(`v${i},${j}`, i, j, i, j + 1);
      const right = () => edgePoint(`v${i + 1},${j}`, i + 1, j, i + 1, j + 1);
      const centreAbove =
        (value(i, j) + value(i + 1, j) + value(i + 1, j + 1) + value(i, j + 1)) / 4 > level;

      switch (code) {
        case 1: case 14: link(left(), bottom()); break;
        case 2: case 13: link(bottom(), right()); break;
        case 3: case 12: link(left(), right()); break;
        case 4: case 11: link(top(), right()); break;
        case 6: case 9: link(top(), bottom()); break;
        case 7: case 8: link(left(), top()); break;
        case 5:
          if (centreAbove) { link(left(), top()); link(bottom(), right()); }
          else { link(top(), right()); link(left(), bottom()); }
          break;
        case 10:
          if (centreAbove) { link(top(), right()); link(left(), bottom()); }
          else { link(left(), top()); link(bottom(), right()); }
          break;
      }
    }
  }

  // Chain linked edge points into polylines: open chains first, then closed loops.
  const visited = new Set();
  const lines = [];
  const walk = (start) => {
    const chain = [start];
    visited.add(start);
    let current = start;
    for (;;) {
      const next = links.get(current).find((key) => !visited.has(key));
      if (next === undefined) break;
      visited.add(next);
      chain.push(next);
      current = next;
    }
    const closed = chain.length > 2 && links.get(current).includes(start);
    return { pts: chain.map((key) => points.get(key)), closed };
  };
  for (const [key, neighbours] of links) if (neighbours.length === 1 && !visited.has(key)) lines.push(walk(key));
  for (const key of links.keys()) if (!visited.has(key)) lines.push(walk(key));
  return lines;
}

/** Douglas-Peucker line simplification. */
function simplify(pts, tolerance) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const d = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length;
    if (d > worst) { worst = d; index = i; }
  }
  if (worst <= tolerance) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(pts.slice(index), tolerance)];
}

const fmt = (n) => Math.round(n);

/** Smooth curve through the points: quadratic segments between midpoints. */
function smoothPath(pts, closed) {
  if (closed) {
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const start = mid(pts[pts.length - 1], pts[0]);
    let d = `M${fmt(start[0])} ${fmt(start[1])}`;
    for (let i = 0; i < pts.length; i++) {
      const m = mid(pts[i], pts[(i + 1) % pts.length]);
      d += `Q${fmt(pts[i][0])} ${fmt(pts[i][1])} ${fmt(m[0])} ${fmt(m[1])}`;
    }
    return `${d}Z`;
  }
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += `Q${fmt(pts[i][0])} ${fmt(pts[i][1])} ${fmt(m[0])} ${fmt(m[1])}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fmt(last[0])} ${fmt(last[1])}`;
}

function contours(seed) {
  const nx = WIDTH / STEP + 1;
  const ny = HEIGHT / STEP + 1;
  const f = heightField(seed);
  const grid = new Float64Array(nx * ny);
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const v = f(i * STEP, j * STEP);
      grid[j * nx + i] = v;
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  }
  const paths = [];
  for (let l = 1; l <= LEVELS; l++) {
    const level = min + ((max - min) * l) / (LEVELS + 1);
    for (const { pts, closed } of trace(grid, nx, ny, level)) {
      const simple = simplify(pts, SIMPLIFY);
      if (simple.length >= MIN_POINTS) paths.push(smoothPath(simple, closed));
    }
  }
  return paths.join("");
}

const symbols = Object.entries(SEEDS)
  .map(
    ([id, seed]) =>
      `<symbol id="${id}" viewBox="0 0 ${WIDTH} ${HEIGHT}"><path d="${contours(seed)}" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></symbol>`,
  )
  .join("\n");

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "contours.svg");
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols}\n</svg>\n`);
console.log(`wrote ${out} (${(fs.statSync(out).size / 1024).toFixed(1)} KB)`);
