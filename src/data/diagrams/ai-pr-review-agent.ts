import type { DiagramDefinition } from "./types";

/**
 * AI PR Review Agent: GitHub Actions starts a LangGraph run that fans out to three
 * specialist agents in parallel, then merges and ranks their findings.
 */
export const aiPrReviewAgentDiagram: DiagramDefinition = {
  title: "AI PR Review Agent architecture",
  heading: "Three specialist agents review every pull request in parallel",
  description:
    "Opening a pull request triggers GitHub Actions, which starts a LangGraph run. It fetches the diff and retrieves repository context, then fans out in parallel to a bug analyzer, a test writer that runs its tests before suggesting them, and a security scanner that uses Semgrep plus LLM triage. Their findings join in a merge and rank step that applies severity thresholds and repository rules, and the results are posted as PR comments. LangSmith traces every run.",
  width: 1300,
  height: 560,
  footnote: "High-severity findings block the merge.",
  groups: [{ id: "graph", label: "LangGraph", x: 470, y: 30, width: 800, height: 490 }],
  nodes: [
    { id: "pr", label: "PR opened", x: 110, y: 110, width: 160, kind: "external" },
    { id: "actions", label: "GitHub Actions", x: 320, y: 110, width: 180 },

    // Inside the LangGraph run
    { id: "fetch", label: "Fetch diff", x: 620, y: 110, width: 180 },
    { id: "context", label: "Retrieve repo context", x: 870, y: 110, width: 240 },
    { id: "bugs", label: "Bug analyzer", x: 610, y: 280, width: 210, height: 74 },
    {
      id: "tests",
      label: "Test writer",
      sublabel: "runs its tests before suggesting them",
      x: 870,
      y: 280,
      width: 210,
      height: 74,
    },
    {
      id: "security",
      label: "Security scanner",
      sublabel: "Semgrep plus LLM triage",
      x: 1130,
      y: 280,
      width: 210,
      height: 74,
    },
    {
      id: "merge",
      label: "Merge and rank",
      sublabel: "severity thresholds · repo rules",
      x: 870,
      y: 450,
      width: 300,
      highlight: true,
    },
    { id: "post", label: "Post PR comments", x: 1150, y: 450, width: 200 },

    // Side box
    { id: "langsmith", label: "LangSmith", sublabel: "traces every run", x: 250, y: 450, width: 240, kind: "external", dashed: true },
  ],
  edges: [
    { from: "pr", to: "actions" },
    { from: "actions", to: "fetch" },
    { from: "fetch", to: "context" },

    // Fan out in parallel
    { from: "context", to: "bugs", fromSide: "bottom", toSide: "top", fromOffset: -70, label: "in parallel" },
    { from: "context", to: "tests", fromSide: "bottom", toSide: "top" },
    { from: "context", to: "security", fromSide: "bottom", toSide: "top", fromOffset: 70 },

    // Join
    { from: "bugs", to: "merge", fromSide: "bottom", toSide: "top", toOffset: -70 },
    { from: "tests", to: "merge", fromSide: "bottom", toSide: "top" },
    { from: "security", to: "merge", fromSide: "bottom", toSide: "top", toOffset: 70 },
    { from: "merge", to: "post" },

    { from: "graph", to: "langsmith", fromSide: "left", toSide: "right", dashed: true },
  ],
};
