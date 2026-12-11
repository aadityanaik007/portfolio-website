import type { DiagramDefinition } from "./types";

/** Automated incident triage (home page, Production Support case study). One row, left to right. */
export const supportTriageDiagram: DiagramDefinition = {
  title: "Automated incident triage",
  description:
    "When an alert fires, a Python script pulls recent errors through the Splunk API, matches them against known issue patterns, and writes the likely cause and runbook link on the ServiceNow ticket.",
  width: 690,
  height: 120,
  minWidth: 520,
  nodes: [
    { id: "alert", label: "Alert\nfires", x: 72, y: 60, width: 108, kind: "external" },
    { id: "script", label: "Python\nscript", x: 208, y: 60, width: 108 },
    { id: "splunk", label: "Splunk\nAPI", x: 344, y: 60, width: 108, kind: "external" },
    { id: "match", label: "Match known\npatterns", x: 480, y: 60, width: 108 },
    { id: "ticket", label: "ServiceNow\nticket", x: 616, y: 60, width: 108, highlight: true },
  ],
  edges: [
    { from: "alert", to: "script" },
    { from: "script", to: "splunk" },
    { from: "splunk", to: "match" },
    { from: "match", to: "ticket" },
  ],
};
