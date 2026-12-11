"use client";

import { m } from "framer-motion";
import { Fragment } from "react";

type SplitTextProps = {
  /** Text to reveal. Wrap words in *asterisks* to set them in the serif emphasis style. */
  text: string;
  className?: string;
  /** Classes for serif emphasis words. */
  serifClassName?: string;
  /** Delay before the first word, in seconds. */
  delay?: number;
  /** "view" animates when scrolled into view; "load" animates immediately. */
  trigger?: "view" | "load";
};

/** `attach` means no space before this word (e.g. a comma right after an emphasised word). */
type Word = { text: string; serif: boolean; attach: boolean };

/** Splits "WORK *EXPERIENCE*" into words, flagging the starred ones. */
export function parseEmphasis(text: string): Word[] {
  const words: Word[] = [];
  let previous = "";
  for (const part of text.split(/(\*[^*]+\*)/g).filter(Boolean)) {
    const serif = part.startsWith("*") && part.endsWith("*");
    const body = serif ? part.slice(1, -1) : part;
    // Glued only when nothing separates this part from the previous one, e.g. "*scalable*,".
    const glued = words.length > 0 && !/^\s/.test(body) && !/\s$/.test(previous);
    body
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word, index) => words.push({ text: word, serif, attach: index === 0 && glued }));
    previous = part;
  }
  return words;
}

export const plainText = (text: string) => text.replace(/\*/g, "");

/**
 * Reveals text word by word, each word sliding up from behind a mask.
 * Screen readers get the plain text once; the animated words are hidden from them.
 */
export function SplitText({
  text,
  className,
  serifClassName = "type-serif text-serif-accent",
  delay = 0,
  trigger = "view",
}: SplitTextProps) {
  const words = parseEmphasis(text);
  const target = { y: "0%", opacity: 1 };

  return (
    <span className={className}>
      <span className="sr-only">{plainText(text)}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <Fragment key={`${word.text}-${index}`}>
            {index > 0 && !word.attach && " "}
            <span className="inline-block overflow-y-clip pb-[0.06em] align-bottom">
              <m.span
                className={`inline-block ${word.serif ? serifClassName : ""}`}
                initial={{ y: "105%", opacity: 0 }}
                {...(trigger === "load"
                  ? { animate: target }
                  : { whileInView: target, viewport: { once: true, margin: "0px 0px -8% 0px" } })}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: delay + index * 0.045 }}
              >
                {word.text}
              </m.span>
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
