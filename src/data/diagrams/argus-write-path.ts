import type { DiagramDefinition } from "./types";

const CONSUMER_Y = 935;
const CONSUMER_WIDTH = 210;

/**
 * Accrete AI, Project Argus: how extracted items become rows in PostgreSQL and fan out
 * to the graph, search, scoring and alerts. Kafka topics use the shaded "queue" style.
 */
export const argusWritePathDiagram: DiagramDefinition = {
  title: "Project Argus write path",
  description:
    "Extracted items arrive on two Kafka topics, keyed by source and item ID. The entity resolver upserts entities and publishes relationship writes, keyed by the relationship, to a single relationship writer that commits one PostgreSQL transaction plus an outbox event. The outbox feeds the graph-changes topic, consumed by Neo4j sync, the search indexer, the risk scorer and alerts.",
  width: 1160,
  height: 1000,
  nodes: [
    // 1. Input topics
    {
      id: "fast",
      label: "extracted-items-fast",
      sublabel: "social, news\nkey: source + item ID",
      x: 330,
      y: 70,
      width: 300,
      kind: "queue",
    },
    {
      id: "bulk",
      label: "extracted-items-bulk",
      sublabel: "registries, filings, trade, lists\nkey: source + item ID",
      x: 830,
      y: 70,
      width: 320,
      kind: "queue",
    },

    // 2. Resolver and its dead-letter topic
    {
      id: "resolver",
      label: "Entity resolver",
      sublabel: "upsert on match key · aliases\nnightly merge job",
      x: 580,
      y: 215,
      width: 340,
    },
    { id: "dlq", label: "dead-letter topic", x: 1000, y: 215, width: 200, kind: "queue" },

    // 3. Relationship writes
    {
      id: "relWrites",
      label: "relationship-writes",
      sublabel: "key: from_id + relation + to_id",
      x: 580,
      y: 355,
      width: 340,
      kind: "queue",
    },

    // 4. The single writer per relationship
    {
      id: "writer",
      label: "Relationship writer",
      sublabel: "one Postgres transaction\n+ outbox event",
      x: 580,
      y: 495,
      width: 340,
      highlight: true,
    },

    // 5. Source of truth
    {
      id: "postgres",
      label: "PostgreSQL",
      sublabel: "source of truth · Multi-AZ, read replicas\ntables: entities · relationships · evidence",
      x: 580,
      y: 645,
      width: 440,
      kind: "store",
    },

    // 6. Change stream
    {
      id: "changes",
      label: "graph-changes",
      sublabel: "from the outbox\nkey: entity ID",
      x: 580,
      y: 790,
      width: 360,
      kind: "queue",
    },

    // 7. Consumers
    { id: "neo4j", label: "Neo4j sync", sublabel: "multi-hop graph copy", x: 190, y: CONSUMER_Y, width: CONSUMER_WIDTH },
    { id: "search", label: "Search indexer", sublabel: "Elasticsearch", x: 450, y: CONSUMER_Y, width: CONSUMER_WIDTH },
    { id: "scorer", label: "Risk scorer", x: 710, y: CONSUMER_Y, width: CONSUMER_WIDTH, height: 60 },
    { id: "alerts", label: "Alerts", x: 970, y: CONSUMER_Y, width: CONSUMER_WIDTH, height: 60 },
  ],
  edges: [
    { from: "fast", to: "resolver", fromSide: "bottom", toSide: "top" },
    { from: "bulk", to: "resolver", fromSide: "bottom", toSide: "top" },
    { from: "resolver", to: "dlq", label: "poison messages", dashed: true },
    { from: "resolver", to: "relWrites", label: "publish" },
    { from: "relWrites", to: "writer", label: "one writer per key" },
    { from: "writer", to: "postgres", label: "commit" },
    { from: "postgres", to: "changes", label: "outbox" },
    { from: "changes", to: "neo4j", fromSide: "bottom", toSide: "top", fromOffset: -160 },
    { from: "changes", to: "search", fromSide: "bottom", toSide: "top", fromOffset: -60 },
    { from: "changes", to: "scorer", fromSide: "bottom", toSide: "top", fromOffset: 60 },
    { from: "changes", to: "alerts", fromSide: "bottom", toSide: "top", fromOffset: 160 },
  ],
};
