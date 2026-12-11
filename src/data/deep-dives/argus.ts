import type { DetailSection } from "../content";
import type { Workflow } from "../diagrams/types";

/** Per-source workflows, shown as tabs under the Argus pipeline diagram. */
export const argusWorkflows: Workflow[] = [
  {
    title: "Social media",
    takeaway: "Early, low-trust signals from free text.",
    steps: [
      { name: "Fetch posts", subtitle: "newest first, to checkpoint" },
      { name: "Translate", subtitle: "detect language, keep original" },
      { name: "NER and sentiment", subtitle: "names, places, stance, tone" },
      { name: "Resolve", subtitle: "match to known entities" },
      { name: "Relations", subtitle: "per-sentence classifier" },
    ],
  },
  {
    title: "Government lists",
    takeaway: "No text model: list changes drive alerts.",
    steps: [
      { name: "Fetch list", subtitle: "daily, via API" },
      { name: "Diff changes", subtitle: "added, removed" },
      { name: "Normalize", subtitle: "names, aliases" },
      { name: "Resolve", subtitle: "to graph entities" },
      { name: "Flag network", subtitle: "spread risk to neighbors" },
    ],
  },
  {
    title: "Stock filings",
    takeaway: "Tables map directly; narrative text uses ML.",
    steps: [
      { name: "Fetch PDFs", subtitle: "daily filings" },
      { name: "Parse", subtitle: "tables and text" },
      { name: "Map tables", subtitle: "shareholders, subsidiaries" },
      { name: "Text NER", subtitle: "narrative sections" },
      { name: "Relations", subtitle: "owns, controls, with stake %" },
    ],
  },
  {
    title: "Company registries",
    takeaway: "The structured backbone of ownership.",
    steps: [
      { name: "Fetch records", subtitle: "weekly, paid API" },
      { name: "Normalize", subtitle: "Chinese, pinyin, reg. number" },
      { name: "Resolve", subtitle: "match on reg. number first" },
      { name: "Map fields", subtitle: "owners, directors" },
      { name: "Ownership", subtitle: "tree, several tiers deep" },
    ],
  },
  {
    title: "Trade records",
    takeaway: "Who ships what to whom.",
    steps: [
      { name: "Fetch", subtitle: "weekly batches" },
      { name: "Normalize", subtitle: "shipper names, product codes" },
      { name: "Resolve", subtitle: "shipper and receiver" },
      { name: "Map links", subtitle: "ships to, with product, volume" },
      { name: "Trade lanes", subtitle: "aggregated over time" },
    ],
  },
];

/** Deep-dive sections, shown after Challenges and Impact on the Argus page. */
export const argusSections: DetailSection[] = [
  {
    id: "data-model",
    title: "Data Model",
    blocks: [
      {
        type: "paragraph",
        text: "Think of it as a contact book: cards (who exists), lines (how they relate) and receipts (why we believe it).",
      },
      {
        type: "table",
        caption: "Core tables",
        columns: ["Table", "Holds", "Unique on"],
        rows: [
          [
            "`entities`",
            "One card per real-world thing: name, Chinese name, aliases, reg number",
            "`match_key`",
          ],
          [
            "`relationships`",
            "One line per pair and label: details, confidence, first and last seen",
            "`from_id, relation, to_id`",
          ],
          ["`evidence`", "One receipt per mention: source, item ID, snippet, trust", "`source, source_item_id`"],
        ],
      },
      {
        type: "paragraph",
        text: "A second source never creates a duplicate line; it adds a receipt and raises confidence.",
      },
      {
        type: "timeline",
        note: "Illustrative values, not real Accrete data",
        items: [
          {
            label: "Day 1 · Weibo",
            text: "\"Xinda bought 30% of Pacific\". Entity `E202` Pacific is created; `R900` (`E101` owns `E202`, 30%) starts at confidence 0.35; receipt `V1` from Weibo, low trust.",
          },
          {
            label: "Day 8 · Qichacha registry",
            text: "`E202` gains its Chinese name and reg number; `R900` rises to confidence 0.92; receipt `V2` from Qichacha, high trust.",
          },
          {
            label: "If sources disagree",
            text: "25% vs 30%: both stay visible through their receipts, and the line is flagged.",
          },
        ],
      },
      { type: "subheading", text: "Relations by source" },
      {
        type: "table",
        caption: "Relations by source",
        columns: ["Source", "Relations", "How", "Trust"],
        rows: [
          ["Qichacha", "`owns`, `director_of`, `located_in`", "Mapped from fields", "High"],
          ["CNINFO", "`parent_of`, `owns`, `partners_with`", "Tables mapped; narrative via ML", "High"],
          ["Panjiva", "`ships_to`, `carrier_for`", "Mapped from shipper and receiver", "High"],
          ["Screening List", "`listed_on`", "Mapped from entries", "Highest"],
          [
            "Weibo and news",
            "`partners_with`, `mentioned_with`, claimed `owns`",
            "ML relation classifier",
            "Low to medium",
          ],
        ],
      },
    ],
  },
  {
    id: "entity-resolution",
    title: "Entity Resolution",
    blocks: [
      {
        type: "paragraph",
        text: "Upsert means find or create in one atomic step: if two workers race, only one insert succeeds and the other gets the same ID back.",
      },
      {
        type: "code",
        language: "sql",
        caption: "Find or create an entity",
        code: `INSERT INTO entities (match_key, name, type)
VALUES ('pacific components|company|cn', 'Pacific Components Ltd', 'company')
ON CONFLICT (match_key) DO UPDATE SET last_seen = now()
RETURNING entity_id;`,
      },
      {
        type: "bullets",
        items: [
          "Match key: an official ID first (for example `cn_uscc:91440300XXXX` or `ticker:SZ.002415`), otherwise normalized name + type + country.",
          "Normalization: lowercase, strip punctuation and suffixes (Ltd, Co., 有限公司), convert Chinese to pinyin.",
          "What the key misses: Chinese vs English names (linked through an aliases table), common person names (checked with context), fuzzy variants like \"Pacific Comp.\" (short lock while matching, plus a merge job).",
          "Merges: a nightly job finds near-duplicates; sure matches merge automatically, unsure ones go to an analyst review queue (one click: merge, or not the same). The survivor keeps all lines and receipts, duplicate lines combine, self-links drop, the old name becomes an alias, the old ID redirects, and every merge is logged so it can be undone.",
        ],
      },
    ],
  },
  {
    id: "kafka-write-path",
    title: "Kafka Write Path",
    blocks: [
      {
        type: "paragraph",
        text: "Kafka absorbs spikes, lets ML workers run at full speed, gives each relationship one writer, and survives crashes. Argus handled thousands of records per second.",
      },
      {
        type: "table",
        caption: "Topics, keys and consumers",
        columns: ["Topic", "Key", "Consumer"],
        rows: [
          ["`extracted-items-fast` and `extracted-items-bulk`", "source + item ID", "Entity resolver"],
          [
            "`relationship-writes`",
            "`from_id` + relation + `to_id`",
            "Relationship writer (one Postgres transaction + outbox event)",
          ],
          ["`graph-changes` (from the outbox)", "entity ID", "Neo4j sync, search indexer, risk scorer, alerts"],
        ],
      },
      {
        type: "bullets",
        items: [
          "Example: 5,000 posts on a 12-partition topic is about 400 per lane, 12 workers in parallel, each lane in order.",
          "Reliability: at-least-once delivery with idempotent writes, offset committed after the DB commit, replication factor 3, a dead-letter topic, and watching for hot partitions.",
          "Cost: compression, producer batching, short retention with S3 for replay.",
          "Neo4j: Postgres is the source of truth; Neo4j is a rebuildable graph copy for fast multi-hop questions, synced from `graph-changes` with `MERGE`. Used for ownership tracing, risk spreading from listed entities, spotting shell clusters, and the analyst network view.",
        ],
      },
      {
        type: "code",
        language: "cypher",
        caption: "Owners up to four tiers away that are on the US Entity List",
        code: `MATCH path = (c:Company {entity_id: 'E202'})<-[:OWNS*1..4]-(o)-[:LISTED_ON]->(:List {name: 'US Entity List'})
RETURN path`,
      },
    ],
  },
  {
    id: "observability",
    title: "Observability and Production",
    blocks: [
      {
        type: "table",
        caption: "What we watch and when we alert",
        columns: ["Stage", "Watch", "Alert when"],
        rows: [
          ["Airflow", "Run success, items pulled", "A DAG fails twice or a source pulls 0 items"],
          ["Kafka", "Consumer lag per partition, DLQ size", "Lag above a few minutes, or DLQ growing"],
          [
            "Resolver and writer",
            "New vs matched entities, write time, retries",
            "New-entity rate or retries spike",
          ],
          [
            "End to end",
            "Freshness from published to searchable",
            "Above target, for example 10 minutes",
          ],
        ],
      },
      {
        type: "bullets",
        items: [
          "Every item carries a correlation ID from fetch to database; data quality tracks volume drops, missing fields, duplicate rate and merge rate; model health tracks NER confidence drift and analyst rejection rate.",
          "Dev, staging and production, all in Terraform on AWS; Docker services on Kubernetes, with ML workers on a GPU node group and the resolver and writer autoscaling on Kafka lag.",
          "Postgres Multi-AZ with read replicas, Redis, and S3 for raw data and replay.",
          "CI/CD: tests, build, staging, then canary to production; a new model must beat the current one on the labelled test set.",
          "Security: private subnets, Secrets Manager, least-privilege IAM, encryption, and GovCloud for government deployments.",
        ],
      },
    ],
  },
];
