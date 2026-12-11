"use client";

import { m } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Starting offset in px. Positive y slides up into place; negative x slides in from the left. */
  y?: number;
  x?: number;
};

/** Fades and slides its content into place the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0, y = 28, x = 0 }: RevealProps) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </m.div>
  );
}
