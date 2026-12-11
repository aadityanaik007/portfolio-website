"use client";

import { m, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";

type CursorMode = "default" | "hover" | "view";

const INTERACTIVE = "a, button, [role='button'], summary, label, [data-cursor]";

const RING_SIZE: Record<CursorMode, number> = { default: 32, hover: 56, view: 84 };

/**
 * A ring that follows the mouse and grows over links and cards.
 * Only mounts for precise pointers (mouse or trackpad); touch devices keep the native behaviour.
 */
export function CustomCursor() {
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  return finePointer ? <Cursor /> : null;
}

function Cursor() {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 450, damping: 40, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 450, damping: 40, mass: 0.6 });
  const [mode, setMode] = useState<CursorMode>("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      const target = event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
      if (!target) setMode("default");
      else setMode(target.getAttribute("data-cursor") === "view" ? "view" : "hover");
    }

    function onLeave() {
      setVisible(false);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-custom-cursor");
    };
  }, [x, y]);

  const size = RING_SIZE[mode];

  return (
    // Difference blending keeps the white cursor visible on both paper and dark sections.
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200] mix-blend-difference">
      <m.div className="absolute left-0 top-0" style={{ x: reduceMotion ? x : ringX, y: reduceMotion ? y : ringY }}>
        <m.div
          className="relative grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white"
          initial={false}
          animate={{ width: size, height: size, opacity: visible ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
        >
          <m.span
            className="absolute inset-0 rounded-full bg-white"
            initial={false}
            animate={{ opacity: mode === "default" ? 0 : mode === "view" ? 1 : 0.15 }}
            transition={{ duration: 0.2 }}
          />
          {mode === "view" && (
            <span className="relative font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-black">
              View
            </span>
          )}
        </m.div>
      </m.div>
      <m.div className="absolute left-0 top-0" style={{ x, y }}>
        <m.div
          className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          initial={false}
          animate={{ opacity: visible && mode === "default" ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        />
      </m.div>
    </div>
  );
}
