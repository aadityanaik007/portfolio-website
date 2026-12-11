import type { DiagramDefinition } from "./types";

const SOURCE_Y = 70;
const SOURCE_WIDTH = 200;

/**
 * Accrete AI, Project Argus: the main pipeline, top to bottom.
 * Five sources feed one ingestion layer, split into a text lane (ML) and a structured lane
 * (field mapping), then join into one knowledge graph.
 */
export const argusPipelineDiagram: DiagramDefinition = {
  title: "Project Argus data and ML pipeline",
  description:
    "Five sources are pulled by Airflow into S3, parsed into one format, then split into a text lane (translation, NER, entity resolution, relation classification) and a structured lane (name normalization, entity resolution, direct field mapping). Both lanes aggregate links into the knowledge graph, which feeds risk scoring and the hot storage analysts use.",
  width: 1200,
  height: 1380,
  groups: [
    { label: "Text lane", sublabel: "social, news, filing text", x: 120, y: 410, width: 420, height: 470 },
    {
      label: "Structured lane",
      sublabel: "registries, trade, lists",
      x: 660,
      y: 410,
      width: 420,
      height: 470,
      labelAlign: "right",
    },
  ],
  nodes: [
    // 1. Sources
    { id: "social", label: "Social media", sublabel: "Weibo · every 5 min", x: 120, y: SOURCE_Y, width: SOURCE_WIDTH, kind: "external" },
    { id: "lists", label: "Gov lists", sublabel: "Screening List · daily", x: 360, y: SOURCE_Y, width: SOURCE_WIDTH, kind: "external" },
    { id: "filings", label: "Stock filings", sublabel: "CNINFO · daily", x: 600, y: SOURCE_Y, width: SOURCE_WIDTH, kind: "external" },
    { id: "registries", label: "Registries", sublabel: "Qichacha · weekly", x: 840, y: SOURCE_Y, width: SOURCE_WIDTH, kind: "external" },
    { id: "trade", label: "Trade records", sublabel: "Panjiva · weekly", x: 1080, y: SOURCE_Y, width: SOURCE_WIDTH, kind: "external" },

    // 2. Ingestion
    {
      id: "airflow",
      label: "Airflow DAG per source → raw data in S3",
      sublabel: "checkpoint pulls only new items · dedupe on ID + text hash",
      x: 600,
      y: 200,
      width: 1160,
    },

    // 3. One standard format
    {
      id: "parse",
      label: "Parse and clean",
      sublabel: "one format: text, author, date, source\nskip already-processed items",
      x: 600,
      y: 320,
      width: 440,
    },

    // 4a. Text lane
    { id: "translate", label: "Detect language, translate", x: 330, y: 500, width: 300 },
    { id: "ner", label: "NER", sublabel: "companies · people · places", x: 330, y: 610, width: 300 },
    { id: "resolveText", label: "Entity resolution", x: 330, y: 720, width: 300 },
    { id: "relations", label: "Relation classifier", sublabel: "per sentence", x: 330, y: 830, width: 300 },

    // 4b. Structured lane
    { id: "normalize", label: "Normalize names", sublabel: "Chinese → pinyin", x: 870, y: 500, width: 300 },
    { id: "resolveStructured", label: "Entity resolution", x: 870, y: 610, width: 300 },
    {
      id: "mapLinks",
      label: "Map links from fields",
      sublabel: "filing tables too\nmost trusted evidence",
      x: 870,
      y: 720,
      width: 300,
    },

    // 5 to 8. Join, graph, scoring, serving
    {
      id: "aggregate",
      label: "Aggregate links across posts + sources",
      sublabel: "group by (entity, relation, entity)\nmore sources raise confidence",
      x: 600,
      y: 960,
      width: 620,
    },
    {
      id: "graph",
      label: "Knowledge graph",
      sublabel: "entities as nodes\nrelationships as edges",
      x: 600,
      y: 1080,
      width: 360,
      highlight: true,
    },
    {
      id: "risk",
      label: "Risk scoring",
      sublabel: "direct flags · network proximity · red flags",
      x: 600,
      y: 1200,
      width: 380,
    },
    {
      id: "serving",
      label: "Hot storage and analysts",
      sublabel: "Elasticsearch · Redis · APIs · alerts",
      x: 600,
      y: 1315,
      width: 420,
      kind: "store",
    },
  ],
  // Top-down flow: lines leave from the bottom and enter at the top. Where boxes overlap
  // horizontally, the renderer draws a single straight line through the shared span.
  edges: [
    { from: "social", to: "airflow", fromSide: "bottom", toSide: "top" },
    { from: "lists", to: "airflow", fromSide: "bottom", toSide: "top" },
    { from: "filings", to: "airflow", fromSide: "bottom", toSide: "top" },
    { from: "registries", to: "airflow", fromSide: "bottom", toSide: "top" },
    { from: "trade", to: "airflow", fromSide: "bottom", toSide: "top" },
    { from: "airflow", to: "parse" },

    { from: "parse", to: "translate", fromSide: "bottom", toSide: "top" },
    { from: "translate", to: "ner" },
    { from: "ner", to: "resolveText" },
    { from: "resolveText", to: "relations" },

    { from: "parse", to: "normalize", fromSide: "bottom", toSide: "top" },
    { from: "normalize", to: "resolveStructured" },
    { from: "resolveStructured", to: "mapLinks" },

    { from: "relations", to: "aggregate", fromSide: "bottom", toSide: "top" },
    { from: "mapLinks", to: "aggregate", fromSide: "bottom", toSide: "top" },
    { from: "aggregate", to: "graph" },
    { from: "graph", to: "risk" },
    { from: "risk", to: "serving" },
  ],
};
