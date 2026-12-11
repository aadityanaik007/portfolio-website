"use client";

import { contours as d3Contours } from "d3-contour";
import type { MultiPolygon } from "geojson";
import { useEffect, useRef, useState } from "react";
import { createNoise3D } from "@/lib/noise";
import { Contours } from "./Contours";

/** Contour lines, and two soft filled bands, as thresholds of the same moving field. */
const LINE_LEVELS = [-0.72, -0.56, -0.4, -0.24, -0.08, 0.08, 0.24, 0.4, 0.56, 0.72];
const FILL_LEVELS = [0.3, 0.5];
const PAD = 2; // grid cells beyond each edge, so contour borders never show

/**
 * Live topographic background: an animated noise field traced into contours with d3,
 * drawn on a canvas. The terrain drifts slowly and rises into a hill under the cursor.
 * Shows the static contour art until the first frame is ready; draws a single still
 * frame for visitors who prefer reduced motion. The parent needs `relative isolate`.
 */
export function LiveContours({ seed = 7 }: { seed?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const noise = createNoise3D(seed);
    const cell = coarse ? 20 : 15;
    const frameMs = 1000 / (coarse ? 20 : 30);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let values = new Float64Array(0);
    let colours = { line: "#d6d8ca", fill1: "#ecece3", fill2: "#e2e4d7" };
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0, seen: false };

    function readColours() {
      const style = getComputedStyle(canvas!);
      colours = {
        line: style.getPropertyValue("--contour").trim() || colours.line,
        fill1: style.getPropertyValue("--surface").trim() || colours.fill1,
        fill2: style.getPropertyValue("--surface-2").trim() || colours.fill2,
      };
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      cols = Math.ceil(width / cell) + PAD * 2 + 1;
      rows = Math.ceil(height / cell) + PAD * 2 + 1;
      values = new Float64Array(cols * rows);
    }

    function sampleField(time: number) {
      const z = time * 0.00004;
      const spread = 2 * 170 * 170;
      for (let j = 0; j < rows; j++) {
        const y = (j - PAD) * cell;
        for (let i = 0; i < cols; i++) {
          const x = (i - PAD) * cell;
          let v = noise(x * 0.0013, y * 0.0013, z) * 0.78 + noise(x * 0.0034, y * 0.0034, z * 1.6 + 9) * 0.22;
          if (pointer.strength > 0.002) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            v += pointer.strength * 0.55 * Math.exp(-(dx * dx + dy * dy) / spread);
          }
          values[j * cols + i] = v;
        }
      }
    }

    function trace(geometry: MultiPolygon) {
      for (const polygon of geometry.coordinates) {
        for (const ring of polygon) {
          for (let k = 0; k < ring.length; k++) {
            const px = (ring[k][0] - PAD) * cell;
            const py = (ring[k][1] - PAD) * cell;
            if (k === 0) ctx!.moveTo(px, py);
            else ctx!.lineTo(px, py);
          }
          ctx!.closePath();
        }
      }
    }

    function draw(time: number) {
      sampleField(time);
      const generator = d3Contours().size([cols, rows]);
      // d3 reads the grid by index, so the typed array can be passed as is.
      const field = values as unknown as number[];
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      ctx!.beginPath();
      trace(generator.contour(field, FILL_LEVELS[0]));
      ctx!.fillStyle = colours.fill1;
      ctx!.globalAlpha = 0.7;
      ctx!.fill("evenodd");

      ctx!.beginPath();
      trace(generator.contour(field, FILL_LEVELS[1]));
      ctx!.fillStyle = colours.fill2;
      ctx!.globalAlpha = 0.55;
      ctx!.fill("evenodd");
      ctx!.globalAlpha = 1;

      ctx!.beginPath();
      for (const level of LINE_LEVELS) trace(generator.contour(field, level));
      ctx!.strokeStyle = colours.line;
      ctx!.lineWidth = 1;
      ctx!.stroke();
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const rect = canvas!.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      pointer.tx = x;
      pointer.ty = y;
      pointer.target = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? 1 : 0;
      if (!pointer.seen) {
        pointer.x = x;
        pointer.y = y;
        pointer.seen = true;
      }
    }

    let raf = 0;
    let last = 0;
    let visible = true;

    function tick(now: number) {
      raf = requestAnimationFrame(tick);
      const dt = now - last;
      if (dt < frameMs) return;
      last = now;
      const ease = 1 - Math.exp(-Math.min(dt, 100) / 260);
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      pointer.strength += (pointer.target - pointer.strength) * (1 - Math.exp(-Math.min(dt, 100) / 500));
      draw(now);
    }

    function start() {
      if (raf || reduceMotion || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    resize();
    readColours();
    // First frame on the next animation frame, then reveal the canvas.
    const first = requestAnimationFrame((now) => {
      draw(reduceMotion ? 0 : now);
      setReady(true);
      start();
    });

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw(0);
    });
    resizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    visibility.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      readColours();
      if (reduceMotion) draw(0);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduceMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(first);
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [seed]);

  return (
    <>
      <div aria-hidden="true" className={`absolute inset-0 -z-10 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}>
        <Contours variant="a" />
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 h-full w-full transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}
