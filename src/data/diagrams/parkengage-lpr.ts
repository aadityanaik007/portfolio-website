import type { DiagramDefinition } from "./types";

const MAIN = 560; // main column
const SIDE = 960; // review column
const AUDIT = 190; // audit column

/**
 * ParkEngage, Kafka LPR Pipeline: plate reads become citations through a chain of Kafka
 * topics and workers. The session-check worker routes reads by confidence; uncertain ones
 * go to human review, whose decisions also become training labels. Every worker writes
 * to an audit side path.
 */
export const parkengageLprDiagram: DiagramDefinition = {
  title: "ParkEngage license plate recognition pipeline on Kafka",
  description:
    "Handheld devices and fixed cameras send plate reads to an ingestion API, which stores the photo in S3 and publishes the read to raw-reads, keyed by plate. A fingerprint worker adds a vehicle fingerprint and confidence score and publishes to enriched-reads. The session-check worker routes low-confidence reads to review-tasks for human review, marks paid high-confidence reads done, and sends unpaid or expired ones to violations. The violations worker checks the grace period, late payment and existing tickets before saving a citation with its audit entry in one transaction and publishing to citations; the citations worker notifies the officer, operator and owner. Every worker also publishes to audit-events, saved by an audit worker to an insert-only table and archived to S3 with Object Lock.",
  width: 1200,
  height: 1470,
  footnote: "Each worker retries, then sends failures to a dead-letter topic; a trace ID rides every message.",
  groups: [
    {
      label: "Audit side path",
      sublabel: "every worker publishes here",
      x: 50,
      y: 880,
      width: 280,
      height: 540,
    },
  ],
  nodes: [
    // Sources
    { id: "handheld", label: "Handheld devices", sublabel: "officers in ungated lots", x: 430, y: 70, width: 220, kind: "external" },
    { id: "cameras", label: "Fixed cameras", sublabel: "constant stream", x: 690, y: 70, width: 220, kind: "external" },

    // Main column
    { id: "ingest", label: "Ingestion API", sublabel: "photo to S3 · event to Kafka", x: MAIN, y: 205, width: 320 },
    { id: "photos", label: "S3", sublabel: "plate photos", x: SIDE, y: 205, width: 220, kind: "store" },
    { id: "raw", label: "raw-reads", sublabel: "key: plate · lands first, nothing lost", x: MAIN, y: 335, width: 320, kind: "queue" },
    {
      id: "fingerprint",
      label: "Fingerprint worker",
      sublabel: "plate · color · make · stickers\n+ confidence score",
      x: MAIN,
      y: 465,
      width: 320,
    },
    { id: "enriched", label: "enriched-reads", x: MAIN, y: 595, width: 320, kind: "queue" },
    {
      id: "session",
      label: "Session-check worker",
      sublabel: "Redis cache · PostgreSQL\nroutes by confidence",
      x: MAIN,
      y: 730,
      width: 320,
      highlight: true,
    },
    { id: "done", label: "Done", sublabel: "no action needed", x: AUDIT - 20, y: 730, width: 200, kind: "external" },
    { id: "violations", label: "violations", sublabel: "a suspicion, not yet a ticket", x: MAIN, y: 880, width: 320, kind: "queue" },
    {
      id: "vworker",
      label: "Violations worker",
      sublabel: "grace period · late payment · existing ticket\ncitation + audit entry in one transaction",
      x: MAIN,
      y: 1030,
      width: 360,
    },
    { id: "citations", label: "citations", sublabel: "confirmed, official tickets", x: MAIN, y: 1170, width: 320, kind: "queue" },
    { id: "cworker", label: "Citations worker", sublabel: "sends notifications", x: MAIN, y: 1300, width: 320 },
    { id: "notify", label: "Officer · operator · owner", x: MAIN, y: 1420, width: 340, kind: "external" },

    // Review column
    { id: "review", label: "review-tasks", sublabel: "low confidence", x: SIDE, y: 730, width: 220, kind: "queue" },
    { id: "human", label: "Human review", sublabel: "confirm or reject", x: SIDE, y: 880, width: 220, kind: "external" },
    { id: "dropped", label: "Dropped", x: SIDE, y: 1010, width: 180, kind: "external" },

    // Audit column
    { id: "auditTopic", label: "audit-events", x: AUDIT, y: 965, width: 220, kind: "queue" },
    { id: "auditWorker", label: "Audit worker", x: AUDIT, y: 1090, width: 220 },
    { id: "auditDb", label: "PostgreSQL", sublabel: "insert-only table", x: AUDIT, y: 1215, width: 220, kind: "store" },
    { id: "archive", label: "S3 Object Lock", sublabel: "archived records", x: AUDIT, y: 1345, width: 220, kind: "store" },
  ],
  edges: [
    { from: "handheld", to: "ingest", fromSide: "bottom", toSide: "top", label: "plate read" },
    { from: "cameras", to: "ingest", fromSide: "bottom", toSide: "top" },
    { from: "ingest", to: "photos", label: "photo" },
    { from: "ingest", to: "raw", label: "event" },
    { from: "raw", to: "fingerprint" },
    { from: "fingerprint", to: "enriched" },
    { from: "enriched", to: "session" },

    // Confidence routing
    { from: "session", to: "done", label: "high confidence\n+ paid" },
    { from: "session", to: "review", label: "low confidence" },
    { from: "session", to: "violations", label: "high confidence +\nunpaid or expired" },

    // Human review
    { from: "review", to: "human" },
    { from: "human", to: "violations", label: "confirmed" },
    { from: "human", to: "dropped", label: "rejected" },
    {
      from: "human",
      to: "fingerprint",
      fromSide: "right",
      toSide: "right",
      dashed: true,
      label: "training labels (ML feedback loop)",
      labelAt: { x: 905, y: 455 },
    },

    // Violations to citations
    { from: "violations", to: "vworker" },
    { from: "vworker", to: "citations" },
    { from: "citations", to: "cworker" },
    { from: "cworker", to: "notify" },

    // Audit side path
    { from: "vworker", to: "auditTopic", fromSide: "left", toSide: "right", dashed: true },
    { from: "auditTopic", to: "auditWorker" },
    { from: "auditWorker", to: "auditDb" },
    { from: "auditDb", to: "archive", dashed: true, label: "archive" },
  ],
};
