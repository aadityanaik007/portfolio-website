import type { DiagramDefinition } from "./types";

/**
 * AI Incident Lab: a failure is injected into the services, signals are collected from
 * every layer, and the diagnosis engine combines them with retrieved runbooks.
 */
export const aiIncidentLabDiagram: DiagramDefinition = {
  title: "AI Incident Lab architecture",
  heading: "Signals from every layer, one grounded diagnosis",
  description:
    "A failure injector breaks the services (FastAPI, PostgreSQL and Redis). Signals are collected from every layer: Prometheus metrics, logs, database state and Redis activity. The signals and runbook retrieval (Sentence Transformers, RAG) feed the diagnosis engine (FastAPI, Groq LLM), which produces a diagnosis naming the component, failure type and root cause. An evaluator scores each diagnosis against ground truth.",
  width: 1200,
  height: 590,
  footnote: "Across 30 injected failures: 93% right component, 90% right failure type, 87% complete diagnosis.",
  groups: [{ id: "signals", label: "Signals", x: 590, y: 30, width: 580, height: 200 }],
  nodes: [
    { id: "injector", label: "Failure injector", x: 150, y: 110, width: 200 },
    { id: "services", label: "Services", sublabel: "FastAPI · PostgreSQL · Redis", x: 420, y: 110, width: 240 },

    // Signals
    { id: "metrics", label: "Prometheus metrics", x: 740, y: 100, width: 250 },
    { id: "logs", label: "Logs", x: 1020, y: 100, width: 250 },
    { id: "database", label: "Database state", x: 740, y: 180, width: 250 },
    { id: "redis", label: "Redis activity", x: 1020, y: 180, width: 250 },

    {
      id: "runbooks",
      label: "Runbook retrieval",
      sublabel: "Sentence Transformers · RAG",
      x: 300,
      y: 360,
      width: 280,
      kind: "store",
    },
    {
      id: "engine",
      label: "Diagnosis engine",
      sublabel: "FastAPI · Groq LLM",
      x: 740,
      y: 360,
      width: 280,
      highlight: true,
    },
    {
      id: "diagnosis",
      label: "Diagnosis",
      sublabel: "component · failure type · root cause",
      x: 740,
      y: 520,
      width: 280,
    },
    { id: "evaluator", label: "Evaluator", sublabel: "scored against ground truth", x: 1040, y: 520, width: 240 },
  ],
  edges: [
    { from: "injector", to: "services" },
    { from: "services", to: "signals" },
    { from: "signals", to: "engine", fromSide: "bottom", toSide: "top" },
    { from: "runbooks", to: "engine" },
    { from: "engine", to: "diagnosis" },
    { from: "diagnosis", to: "evaluator" },
  ],
};
