import type { DiagramDefinition, Workflow } from "@/data/diagrams/types";
import { charsPerLine, LINE, wrap } from "./diagramText";

const BOX_WIDTH = 210;
const MIN_BOX_HEIGHT = 78;
const GAP = 48;
const MARGIN = 20;

/**
 * Turns a workflow into a left-to-right chain of boxes, with the last box highlighted.
 * All boxes share one height, tall enough for the longest step description.
 */
export function workflowDiagram(workflow: Workflow): DiagramDefinition {
  const count = workflow.steps.length;
  const lines = Math.max(0, ...workflow.steps.map((step) => (step.subtitle ? wrap(step.subtitle, charsPerLine(BOX_WIDTH)).length : 0)));
  const boxHeight = Math.max(MIN_BOX_HEIGHT, 46 + lines * LINE);
  const y = boxHeight / 2 + 22;

  return {
    title: `${workflow.title} workflow`,
    description: workflow.takeaway,
    width: MARGIN * 2 + count * BOX_WIDTH + (count - 1) * GAP,
    height: boxHeight + 44,
    nodes: workflow.steps.map((step, index) => ({
      id: `step-${index}`,
      label: step.name,
      sublabel: step.subtitle,
      x: MARGIN + BOX_WIDTH / 2 + index * (BOX_WIDTH + GAP),
      y,
      width: BOX_WIDTH,
      height: boxHeight,
      highlight: index === count - 1,
    })),
    edges: workflow.steps.slice(1).map((_, index) => ({ from: `step-${index}`, to: `step-${index + 1}` })),
  };
}
