import type { DiagramDefinition } from "./types";

/**
 * Self-healing remediation (home page, Production Support case study).
 * The main chain runs left to right; the two outcomes branch below "Verify recovery".
 */
export const supportRemediationDiagram: DiagramDefinition = {
  title: "Self-healing remediation",
  description:
    "A CloudWatch alarm notifies SNS, which triggers the remediation service. It applies a playbook fix and verifies recovery: the incident is either resolved or handed off to a person.",
  width: 690,
  height: 260,
  minWidth: 520,
  nodes: [
    { id: "alarm", label: "CloudWatch\nalarm", x: 72, y: 60, width: 108, kind: "external" },
    { id: "sns", label: "SNS", x: 208, y: 60, width: 108, height: 74, kind: "queue" },
    { id: "service", label: "Remediation\nservice", x: 344, y: 60, width: 108 },
    { id: "fix", label: "Apply\nplaybook fix", x: 480, y: 60, width: 108 },
    { id: "verify", label: "Verify\nrecovery", x: 616, y: 60, width: 108, highlight: true },
    { id: "handoff", label: "Hand off to\na person", x: 480, y: 200, width: 108, kind: "external" },
    { id: "resolved", label: "Resolved", x: 616, y: 200, width: 108, height: 74 },
  ],
  edges: [
    { from: "alarm", to: "sns" },
    { from: "sns", to: "service" },
    { from: "service", to: "fix" },
    { from: "fix", to: "verify" },
    { from: "verify", to: "resolved", fromSide: "bottom", toSide: "top", fromOffset: 28, toOffset: 28 },
    { from: "verify", to: "handoff", fromSide: "bottom", toSide: "top", fromOffset: -28, dashed: true },
  ],
};
