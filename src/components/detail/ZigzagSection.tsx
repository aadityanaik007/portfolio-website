"use client";

import { m } from "framer-motion";
import { useId, type ReactNode } from "react";

export type ZigzagSide = "left" | "right";

type ZigzagSectionProps = {
  side: ZigzagSide;
  /** Shown large in the empty opposite column. */
  index: number;
  title: string;
  /** Wide cards span three quarters of the row (full width on tablets), for tables and code. */
  wide?: boolean;
  children: ReactNode;
};

const EASE = [0.16, 1, 0.3, 1] as const;

// Full class strings so Tailwind can see them.
const CARD = {
  left: "md:col-span-6 md:col-start-1",
  right: "md:col-span-6 md:col-start-7",
  wideLeft: "md:col-span-12 md:col-start-1 lg:col-span-9 lg:col-start-1",
  wideRight: "md:col-span-12 md:col-start-1 lg:col-span-9 lg:col-start-4",
};

const DECORATION = {
  left: "md:flex md:col-span-6 md:col-start-7",
  right: "md:flex md:col-span-6 md:col-start-1 md:flex-row-reverse",
  wideLeft: "lg:flex lg:col-span-3 lg:col-start-10",
  wideRight: "lg:flex lg:col-span-3 lg:col-start-1 lg:flex-row-reverse",
};

/**
 * One row of the zigzag layout: a card on one side of the grid, and a large number on
 * the other. The card slides in from its own side. On mobile the grid collapses to a
 * single column and the number is hidden.
 */
export function ZigzagSection({ side, index, title, wide = false, children }: ZigzagSectionProps) {
  const headingId = useId();
  const isLeft = side === "left";
  const number = String(index).padStart(2, "0");
  const variant = wide ? (isLeft ? "wideLeft" : "wideRight") : side;

  return (
    <section aria-labelledby={headingId} className="grid items-center gap-6 md:grid-cols-12 md:gap-10">
      <m.div
        initial={{ opacity: 0, x: isLeft ? -80 : 80 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 0.9, ease: EASE }}
        className={`min-w-0 rounded-2xl border border-line bg-surface p-6 sm:p-8 md:row-start-1 ${CARD[variant]}`}
      >
        <h2 id={headingId} className="type-heavy text-3xl leading-[0.92] md:text-4xl">
          {title}
        </h2>
        <div className="mt-5">{children}</div>
      </m.div>

      <m.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 1, ease: EASE, delay: 0.2 }}
        className={`hidden items-center gap-6 md:row-start-1 ${DECORATION[variant]}`}
      >
        <span
          className={`h-px flex-1 ${isLeft ? "bg-linear-to-r" : "bg-linear-to-l"} from-fg/40 to-transparent`}
        />
        <span
          className={`type-serif leading-none text-outline ${
            wide ? "text-[clamp(4.5rem,7vw,7rem)]" : "text-[clamp(6rem,12vw,11rem)]"
          }`}
        >
          {number}
        </span>
      </m.div>
    </section>
  );
}
