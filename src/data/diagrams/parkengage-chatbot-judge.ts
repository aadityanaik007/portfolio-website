import type { DiagramDefinition } from "./types";

const TOP = 80;
const CHECKS = 310;
const BOTTOM = 520;

/**
 * ParkEngage AI support chat agent: the nightly LLM-as-a-judge graph. Flagged
 * conversations are loaded from LangSmith, each reply is checked in parallel, and scores
 * roll up per client.
 */
export const parkengageChatbotJudgeDiagram: DiagramDefinition = {
  title: "ParkEngage chatbot quality checks",
  heading: "Flagged conversations are scored automatically, no human at run time",
  description:
    "Flagged conversations (thumbs-down, low ratings, escalations and a 10% sample) are loaded with their LangSmith traces, then each bot reply is checked in parallel: tool checks and quote checks in code, claims and relevance with an LLM. Scores are combined, written to LangSmith and rolled up per client against the 7-day average, with a Slack alert for the worst traces, and failures are added to the offline test set.",
  width: 1240,
  height: 600,
  footnote:
    "The judge is its own LangGraph, separate from production, and runs nightly. Because code verifies every quote, the judge can't invent support.",
  groups: [{ id: "perReply", label: "Per bot reply", x: 60, y: 200, width: 1120, height: 200 }],
  nodes: [
    // Top row
    {
      id: "select",
      label: "Select conversations",
      sublabel: "thumbs-down, 1 to 2 star ratings, escalations, plus a 10% sample",
      x: 180,
      y: TOP,
      width: 280,
    },
    {
      id: "trace",
      label: "Load trace",
      sublabel: "from LangSmith: retrieved chunks and tool outputs",
      x: 560,
      y: TOP,
      width: 280,
    },
    {
      id: "fanout",
      label: "Fan out per reply",
      sublabel: "LangGraph Send, replies run in parallel",
      x: 940,
      y: TOP,
      width: 280,
    },

    // Per bot reply
    {
      id: "tools",
      label: "Tool checks",
      sublabel: "code: right tool and inputs, escalated when needed",
      x: 210,
      y: CHECKS,
      width: 240,
    },
    {
      id: "claims",
      label: "Claims",
      sublabel: "LLM: split the reply into claims, quote evidence for each",
      x: 480,
      y: CHECKS,
      width: 240,
    },
    {
      id: "quoteCheck",
      label: "Quote check",
      sublabel: "code: the quote must exist in the source, else the claim is unsupported",
      x: 780,
      y: CHECKS,
      width: 240,
      highlight: true,
    },
    { id: "relevance", label: "Relevance", sublabel: "LLM: did it answer the question?", x: 1050, y: CHECKS, width: 240 },

    // Bottom row
    { id: "fanin", label: "Fan in and score", x: 160, y: BOTTOM, width: 240 },
    { id: "write", label: "Write scores", sublabel: "to LangSmith", x: 450, y: BOTTOM, width: 240 },
    {
      id: "rollup",
      label: "Per-client rollup",
      sublabel: "compared with the 7-day average; Slack alert with the worst traces",
      x: 760,
      y: BOTTOM,
      width: 280,
    },
    { id: "failures", label: "Add failures", sublabel: "to the offline test set", x: 1070, y: BOTTOM, width: 240 },
  ],
  edges: [
    { from: "select", to: "trace" },
    { from: "trace", to: "fanout" },
    { from: "fanout", to: "perReply", fromSide: "bottom", toSide: "top" },
    { from: "claims", to: "quoteCheck", label: "quotes" },
    { from: "perReply", to: "fanin", fromSide: "bottom", toSide: "top" },
    { from: "fanin", to: "write" },
    { from: "write", to: "rollup" },
    { from: "rollup", to: "failures" },
  ],
};
