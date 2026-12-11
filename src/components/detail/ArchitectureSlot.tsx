import type { ArchitectureDiagramSource, LabeledDiagram } from "@/data/diagrams/types";
import { Tabs } from "../Tabs";
import { ArchitectureView } from "./ArchitectureView";

type ArchitectureSlotProps = {
  diagram?: ArchitectureDiagramSource;
  /** Several diagrams, shown with a small switcher. Takes the place of `diagram`. */
  diagrams?: LabeledDiagram[];
  /** Names the system, e.g. "AI Incident Lab". */
  label: string;
};

/** Row 1 of every detail page: the architecture diagram, or a switcher between several. */
export function ArchitectureSlot({ diagram, diagrams, label }: ArchitectureSlotProps) {
  const many = diagrams && diagrams.length > 1;

  return (
    <figure>
      <figcaption className="type-caption mb-4 flex items-center justify-between gap-4 text-muted">
        <span>Architecture</span>
        <span className="truncate text-right normal-case tracking-normal">{label}</span>
      </figcaption>
      {many ? (
        <Tabs
          label={`${label} diagrams`}
          tabs={diagrams.map((item) => ({
            id: item.label.toLowerCase().replace(/\s+/g, "-"),
            label: item.label,
            content: <ArchitectureView source={item.diagram} label={`${label}: ${item.label}`} />,
          }))}
        />
      ) : (
        <ArchitectureView source={diagrams?.[0]?.diagram ?? diagram} label={label} />
      )}
    </figure>
  );
}
