import Image from "next/image";
import type { ArchitectureDiagramSource, DiagramLegendItem } from "@/data/diagrams/types";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { DiagramPlaceholder } from "./DiagramPlaceholder";

const SWATCH: Record<DiagramLegendItem["swatch"], string> = {
  dashed: "border border-dashed border-fg/70",
  queue: "border border-dashed border-accent-ink bg-accent/25",
  highlight: "border-2 border-accent-ink bg-accent/40",
};

/** One diagram: defined as data (preferred), an image from /public, or the "coming soon" placeholder. */
export function ArchitectureView({ source, label }: { source?: ArchitectureDiagramSource; label: string }) {
  if (!source) return <DiagramPlaceholder />;

  if (typeof source === "string") {
    return (
      <div className="relative aspect-video overflow-hidden rounded-3xl border border-line bg-surface">
        <Image
          src={source}
          alt={`Architecture diagram of ${label}`}
          fill
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="object-contain p-4"
        />
      </div>
    );
  }

  return (
    <>
      {source.heading && <p className="type-heavy mb-4 text-2xl leading-[0.95] md:text-3xl">{source.heading}</p>}
      <ArchitectureDiagram diagram={source} />
      {source.legend && source.legend.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2" aria-label="Diagram key">
          {source.legend.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true" className={`inline-block h-3.5 w-6 rounded ${SWATCH[item.swatch]}`} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      {source.footnote && <p className="mt-3 text-sm leading-relaxed text-muted">{source.footnote}</p>}
    </>
  );
}
