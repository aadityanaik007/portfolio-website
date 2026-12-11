import type { CSSProperties } from "react";

type MarqueeProps = {
  items: readonly string[];
  /** Accessible name for the list. */
  label: string;
  reverse?: boolean;
  /** Seconds for one full loop. */
  duration?: number;
  className?: string;
};

/**
 * A horizontally scrolling ticker in heavy caps. The list is rendered twice so the loop is
 * seamless; the copy is hidden from screen readers. Pauses on hover, stops for reduced motion.
 */
export function Marquee({ items, label, reverse = false, duration = 40, className = "" }: MarqueeProps) {
  const style = {
    "--marquee-duration": `${duration}s`,
    "--marquee-direction": reverse ? "reverse" : "normal",
  } as CSSProperties;

  return (
    <div className={`marquee overflow-hidden py-6 ${className}`} style={style}>
      <div className="marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-label={copy === 0 ? label : undefined}
            aria-hidden={copy === 1 ? true : undefined}
            className={`flex shrink-0 items-center ${copy === 1 ? "marquee-duplicate" : ""}`}
          >
            {items.map((item) => (
              <li key={item} className="flex items-center">
                <span className="type-heavy whitespace-nowrap px-6 text-2xl md:px-9 md:text-3xl">{item}</span>
                <span aria-hidden="true" className="size-2 rotate-45 bg-accent" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
