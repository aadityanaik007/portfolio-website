import { DiagramIcon } from "../Icons";

/** Shown in a diagram slot until a real architecture diagram is added. */
export function DiagramPlaceholder() {
  return (
    <div className="relative grid min-h-[260px] place-items-center overflow-hidden rounded-3xl border border-dashed border-line bg-surface md:aspect-[21/9] md:min-h-0">
      <div aria-hidden="true" className="absolute inset-0 bg-grid opacity-60" />
      {/* Faint sketch of boxes and arrows, purely decorative */}
      <svg
        aria-hidden="true"
        viewBox="0 0 840 360"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full text-fg opacity-[0.12]"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <rect x="60" y="150" width="130" height="56" rx="14" />
        <rect x="290" y="70" width="130" height="56" rx="14" />
        <rect x="290" y="230" width="130" height="56" rx="14" />
        <rect x="520" y="150" width="130" height="56" rx="14" />
        <rect x="700" y="150" width="100" height="56" rx="14" strokeDasharray="5 4" />
        <path d="M190 178h50v-80h50M240 178v80h50M420 98h50v80h50M420 258h50v-80M650 178h50" strokeDasharray="4 6" />
      </svg>
      <div className="relative px-6 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-line bg-bg/70 text-accent-ink backdrop-blur">
          <DiagramIcon size={26} />
        </span>
        <p className="mt-5 font-display text-xl font-semibold tracking-tight md:text-3xl">
          Architecture diagram coming soon
        </p>
        <p className="mt-2 text-sm text-muted">A line diagram of this system&apos;s data flow will appear here.</p>
      </div>
    </div>
  );
}
