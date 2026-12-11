"use client";

import { m } from "framer-motion";

type ScriptWordProps = {
  word: string;
  className?: string;
};

/**
 * A big lime handwritten word that sits behind a heading and wipes in from the left,
 * as if being written. Purely decorative.
 */
export function ScriptWord({ word, className = "" }: ScriptWordProps) {
  return (
    <m.span
      aria-hidden="true"
      className={`pointer-events-none absolute -z-10 select-none whitespace-nowrap font-script leading-none text-accent ${className}`}
      initial={{ clipPath: "inset(-20% 100% -20% 0%)" }}
      whileInView={{ clipPath: "inset(-20% -5% -20% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
    >
      {word}
    </m.span>
  );
}
