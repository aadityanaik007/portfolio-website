type ContoursProps = {
  /** Which generated field to use (see scripts/generate-contours.mjs). */
  variant?: "a" | "b";
  /** Mirror the art so neighbouring sections don't look identical. */
  flip?: "x" | "y" | "xy";
  /** Line colour. Defaults to the surrounding section's --contour token. */
  color?: string;
  className?: string;
};

const FLIP = {
  x: "translate(1600 0) scale(-1 1)",
  y: "translate(0 1000) scale(1 -1)",
  xy: "translate(1600 1000) scale(-1 -1)",
} as const;

/**
 * Topographic contour lines behind a section. The art lives in /contours.svg (downloaded
 * once and cached) and takes its colour from the section's --contour token.
 * The parent needs `relative` (and usually `isolate`) positioning.
 */
export function Contours({ variant = "a", flip, color = "var(--contour)", className = "" }: ContoursProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`}
      style={{ color }}
    >
      <g transform={flip ? FLIP[flip] : undefined}>
        <use href={`/contours.svg#contours-${variant}`} width="1600" height="1000" />
      </g>
    </svg>
  );
}
