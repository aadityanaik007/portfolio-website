/** Stable small hash of a string. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Card artwork: a crop of the contour field, chosen by the project's slug so every card
 * gets its own terrain, with a marker on one of the peaks.
 */
export function ProjectArt({ seed, className = "" }: { seed: string; className?: string }) {
  const h = hash(seed);
  // A 640 x 400 window into the 1600 x 1000 field.
  const x = h % 960;
  const y = (h >>> 11) % 600;
  const variant = h % 2 === 0 ? "a" : "b";
  const markerX = 180 + ((h >>> 5) % 280);
  const markerY = 120 + ((h >>> 13) % 160);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 640 400"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`}
    >
      <g className="text-accent/60 transition-colors duration-500 group-hover:text-accent">
        <use href={`/contours.svg#contours-${variant}`} x={-x} y={-y} width="1600" height="1000" />
      </g>
      <g className="text-accent">
        <circle cx={markerX} cy={markerY} r="20" fill="none" stroke="currentColor" strokeOpacity="0.5" />
        <circle cx={markerX} cy={markerY} r="5" fill="currentColor" />
      </g>
    </svg>
  );
}
