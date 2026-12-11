import type { DiagramDefinition } from "./types";

const PARTITION_Y = 270;
const WORKER_Y = 480;
const STORE_Y = 660;
const COLUMNS = [290, 520, 750];

/**
 * ParkEngage, Payment Gateway: one Kafka topic keyed by transaction ID, three partitions,
 * one worker per partition, and a dead-letter path checked by a reconciliation job.
 */
export const parkengagePaymentsDiagram: DiagramDefinition = {
  title: "ParkEngage payment gateway on Kafka",
  description:
    "The FastAPI payment API publishes each payment event to the transactions topic, keyed by transaction ID, at about 150 requests per second across three partitions. One consumer group runs a worker per partition on Kubernetes; workers write payment records to PostgreSQL, idempotency keys to Redis, and call the payment processor. After retries with backoff, failed messages go to payments-dlq, where a reconciliation job checks each payment with the processor and retries or closes it.",
  width: 1160,
  height: 880,
  footnote: "Offsets are committed after each message, and consumers are idempotent, so reprocessing after a crash is safe.",
  groups: [
    {
      id: "topic",
      tone: "queue",
      label: "Topic: transactions",
      sublabel: "~150 requests per second",
      x: 90,
      y: 170,
      width: 860,
      height: 170,
    },
    {
      id: "consumers",
      label: "One consumer group",
      sublabel: "pods on Kubernetes",
      x: 90,
      y: 390,
      width: 860,
      height: 150,
    },
  ],
  nodes: [
    {
      id: "api",
      label: "Payment API",
      sublabel: "FastAPI · producer\nkey = transaction ID",
      x: 520,
      y: 60,
      width: 320,
    },
    ...COLUMNS.map((x, i) => ({
      id: `p${i}`,
      label: `Partition ${i}`,
      sublabel: "~50 msg/s",
      x,
      y: PARTITION_Y,
      width: 200,
      kind: "queue" as const,
    })),
    ...COLUMNS.map((x, i) => ({
      id: `w${i}`,
      label: `Worker ${i}`,
      sublabel: "confluent-kafka",
      x,
      y: WORKER_Y,
      width: 200,
    })),
    { id: "postgres", label: "PostgreSQL", sublabel: "payment records", x: COLUMNS[0], y: STORE_Y, width: 200, kind: "store" },
    { id: "redis", label: "Redis", sublabel: "idempotency keys", x: COLUMNS[1], y: STORE_Y, width: 200, kind: "store" },
    {
      id: "processor",
      label: "Payment processor",
      sublabel: "gateway calls",
      x: COLUMNS[2],
      y: STORE_Y,
      width: 210,
      kind: "external",
    },
    {
      id: "dlq",
      label: "payments-dlq",
      sublabel: "error · retry count · partition · offset",
      x: 1050,
      y: STORE_Y,
      width: 180,
      kind: "queue",
    },
    {
      id: "recon",
      label: "Reconciliation job",
      sublabel: "verify, then retry or close out",
      x: 1050,
      y: 810,
      width: 180,
    },
  ],
  edges: [
    { from: "api", to: "topic", label: "keyed by transaction ID" },
    { from: "p0", to: "w0" },
    { from: "p1", to: "w1" },
    { from: "p2", to: "w2" },
    { from: "consumers", to: "postgres", fromSide: "bottom", toSide: "top" },
    { from: "consumers", to: "redis", fromSide: "bottom", toSide: "top" },
    { from: "consumers", to: "processor", fromSide: "bottom", toSide: "top" },
    {
      from: "consumers",
      to: "dlq",
      fromSide: "right",
      toSide: "top",
      dashed: true,
      label: "after retries\nwith backoff",
      labelAt: { x: 1060, y: 528, anchor: "start" },
    },
    { from: "dlq", to: "recon" },
    {
      from: "recon",
      to: "processor",
      fromSide: "left",
      toSide: "right",
      label: "check status",
      labelAt: { x: 915, y: 742, anchor: "start" },
    },
  ],
};
