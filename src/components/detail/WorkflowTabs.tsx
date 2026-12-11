import type { Workflow } from "@/data/diagrams/types";
import { workflowDiagram } from "@/lib/workflowDiagram";
import { Tabs } from "../Tabs";
import { ArchitectureDiagram } from "./ArchitectureDiagram";

type WorkflowTabsProps = {
  workflows: Workflow[];
  label: string;
  /** Heading above the tabs. */
  heading?: string;
};

/** Workflows under the main diagram: one tab each, drawn as a chain of steps. */
export function WorkflowTabs({ workflows, label, heading = "Per-source workflows" }: WorkflowTabsProps) {
  return (
    <section aria-labelledby="workflows-heading" className="mt-12">
      <h2 id="workflows-heading" className="type-caption mb-4 text-muted">
        {heading}
      </h2>
      <Tabs
        label={`${label} workflows`}
        tabs={workflows.map((workflow) => ({
          id: workflow.title.toLowerCase().replace(/\s+/g, "-"),
          label: workflow.title,
          content: (
            <div>
              <p className="mb-4 text-muted">
                <span className="font-display font-semibold text-fg">{workflow.title}:</span> {workflow.takeaway}
              </p>
              <ArchitectureDiagram diagram={workflowDiagram(workflow)} />
            </div>
          ),
        }))}
      />
    </section>
  );
}
