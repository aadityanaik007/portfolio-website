"use client";

import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { ScriptWord } from "./ScriptWord";
import { SplitText } from "./SplitText";

type SectionHeadingProps = {
  /** Used for aria-labelledby on the parent section. */
  id: string;
  index: string;
  eyebrow: string;
  /** Heavy uppercase title; wrap words in *asterisks* for serif emphasis. */
  title: string;
  /** Optional lime handwritten word drawn behind the title. */
  script?: string;
  /** Optional short text beside the title (right column on desktop). */
  aside?: ReactNode;
  align?: "left" | "center";
  className?: string;
};

/**
 * Section title in the site's display style: a small caption, then a heavy uppercase
 * title mixing serif emphasis words, with an optional lime script word behind it.
 */
export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  script,
  aside,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const centered = align === "center";

  return (
    <div
      ref={ref}
      className={`relative isolate mb-14 grid gap-8 md:mb-20 ${
        aside && !centered ? "lg:grid-cols-[1.4fr_1fr] lg:items-end" : ""
      } ${centered ? "text-center" : ""} ${className}`}
    >
      <m.div style={{ y: reduceMotion ? 0 : drift }} className="relative">
        {script && (
          <ScriptWord
            word={script}
            className={`top-1/2 -translate-y-1/2 -rotate-[8deg] text-[clamp(6rem,17vw,15rem)] ${
              centered ? "left-1/2 -translate-x-1/2" : "-left-[2vw]"
            }`}
          />
        )}
        <p className={`type-caption flex items-center gap-2 text-muted ${centered ? "justify-center" : ""}`}>
          <span className="text-accent-ink">{index}</span>
          <span aria-hidden="true">/</span>
          <span>{eyebrow}</span>
        </p>
        <h2
          id={id}
          className="type-heavy mt-4 text-[2.9rem] leading-[0.86] sm:text-6xl md:text-7xl lg:text-[6.5rem]"
        >
          <SplitText text={title} />
        </h2>
      </m.div>
      {aside && (
        <div className={`max-w-md text-lg leading-snug text-muted ${centered ? "mx-auto" : "lg:pb-3"}`}>{aside}</div>
      )}
    </div>
  );
}
