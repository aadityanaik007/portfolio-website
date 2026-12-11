import type { DiagramDefinition } from "./types";

/**
 * A simple sample used to test <ArchitectureDiagram /> before the real diagrams arrive.
 * Copy this file to src/data/diagrams/<slug>.ts and edit the nodes and edges.
 */
export const samplePipelineDiagram: DiagramDefinition = {
  title: "Sample event pipeline",
  description:
    "A client calls an API gateway, which publishes events to Kafka. A worker consumes them and writes to PostgreSQL. The gateway uses Redis for rate limiting and the worker reports metrics to Prometheus.",
  width: 1040,
  height: 320,
  nodes: [
    { id: "client", label: "Client", sublabel: "Web / mobile", x: 90, y: 110, width: 130, kind: "external" },
    { id: "gateway", label: "API Gateway", sublabel: "FastAPI", x: 300, y: 110 },
    { id: "kafka", label: "Kafka", sublabel: "topic: orders", x: 520, y: 110, kind: "queue" },
    { id: "worker", label: "Worker", sublabel: "Python consumer", x: 740, y: 110 },
    { id: "db", label: "Database", sublabel: "PostgreSQL", x: 950, y: 110, width: 130, kind: "store" },
    { id: "redis", label: "Redis", sublabel: "rate limits", x: 300, y: 250, width: 130, kind: "store" },
    { id: "metrics", label: "Prometheus", sublabel: "metrics", x: 950, y: 250, width: 130, kind: "external" },
  ],
  edges: [
    { from: "client", to: "gateway", label: "HTTPS" },
    { from: "gateway", to: "kafka", label: "publish" },
    { from: "kafka", to: "worker", label: "consume" },
    { from: "worker", to: "db", label: "upsert" },
    { from: "gateway", to: "redis", label: "check quota" },
    { from: "worker", to: "metrics", label: "export", fromSide: "bottom", toSide: "left", dashed: true },
  ],
};
