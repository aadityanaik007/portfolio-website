import type { DetailSection } from "../content";

/* ---------- Payment Gateway ---------- */

export const paymentsSections: DetailSection[] = [
  {
    id: "design-decisions",
    title: "Design Decisions",
    placement: "afterFeatures",
    blocks: [
      {
        type: "bullets",
        items: [
          "confluent-kafka over aiokafka: the work is database updates and gateway calls. aiokafka could squeeze more out of each worker, but concurrent processing risks out-of-order completion and tricky offset commits. Simpler and safer for payments; we scale by adding partitions instead.",
          "Scaling: 3 partitions means 3 workers in parallel; a 4th worker would sit idle, so partitions and workers grow together.",
          "Lag: latest offset minus committed offset. Growing lag means workers cannot keep up, and it drives alerts.",
        ],
      },
    ],
  },
];

export const paymentsPitch =
  "We published payment events to a Kafka topic keyed by transaction ID, so each payment stays in order. Consumer services built on confluent-kafka processed partitions in parallel on Kubernetes, committed offsets after each message, and stayed idempotent so reprocessing was safe. Failures retried with backoff, then went to a dead-letter topic, where a reconciliation job checked them against the payment processor before retrying or closing them.";

/* ---------- Kafka LPR Pipeline ---------- */

export const lprSections: DetailSection[] = [
  {
    id: "read-to-ticket",
    title: "How a read becomes a ticket",
    placement: "afterTech",
    blocks: [
      {
        type: "steps",
        items: [
          { title: "`raw-reads`", text: "A camera or handheld sends the plate read, and it is saved right away." },
          {
            title: "Fingerprint worker",
            text: "Adds the fingerprint and a confidence score, then publishes to `enriched-reads`.",
          },
          {
            title: "Session-check worker",
            text: "Low confidence goes to `review-tasks`; high confidence and paid is done; high confidence and unpaid or expired goes to `violations`.",
          },
          { title: "Human review", text: "Reads `review-tasks`: confirmed goes to `violations`, rejected is dropped." },
          {
            title: "Violations worker",
            text: "Checks the grace period, late payment and existing tickets. Failing all three saves the citation and its audit entry in one transaction, then publishes to `citations`; any check that clears the car drops it.",
          },
          { title: "Citations worker", text: "Notifies the officer, parking operator and owner." },
        ],
      },
    ],
  },
  {
    id: "audit-trail",
    title: "Audit Trail and Traceability",
    blocks: [
      {
        type: "table",
        caption: "What each audit entry stores",
        columns: ["Field", "Example"],
        rows: [
          ["Event ID and time", "Unique ID, exact timestamp"],
          ["Who", "A person (reviewer) or a service (session-check worker)"],
          ["What", "Flagged, confirmed, rejected, citation issued"],
          ["Which record", "Plate read, violation or citation ID"],
          ["Before and after", "Status unpaid to cited"],
          ["Evidence", "S3 photo link, device ID, confidence score, model version"],
          ["Kafka position", "Topic, partition, offset"],
        ],
      },
      {
        type: "paragraph",
        text: "Every read gets a trace ID when it arrives. It travels with every message from `raw-reads` to `citations` and is stored on every audit entry, so one search shows a ticket's full history: read, fingerprint, review, checks, citation.",
      },
    ],
  },
];
