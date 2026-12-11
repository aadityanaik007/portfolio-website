import type { DetailSection, Stat } from "./content";
import { argusSections, argusWorkflows } from "./deep-dives/argus";
import { lprSections, paymentsPitch, paymentsSections } from "./deep-dives/parkengage";
import { chatbotFlows, chatbotSections, chatbotStats } from "./deep-dives/parkengage-chatbot";
import { argusPipelineDiagram } from "./diagrams/argus-pipeline";
import { argusWritePathDiagram } from "./diagrams/argus-write-path";
import { finRiseRiskDiagram } from "./diagrams/fin-rise-risk";
import { parkengageChatbotArchitectureDiagram } from "./diagrams/parkengage-chatbot-architecture";
import { parkengageChatbotJudgeDiagram } from "./diagrams/parkengage-chatbot-judge";
import { parkengageChatbotPaymentDiagram } from "./diagrams/parkengage-chatbot-payment";
import { parkengageLprDiagram } from "./diagrams/parkengage-lpr";
import { parkengagePaymentsDiagram } from "./diagrams/parkengage-payments";
import type { ArchitectureDiagramSource, LabeledDiagram, Workflow } from "./diagrams/types";

/** A distinct system built inside a job. Deep link: /experience/<job-slug>/<project-slug> */
export type ExperienceProject = {
  slug: string;
  name: string;
  architectureDiagram?: ArchitectureDiagramSource;
  /** Several diagrams with a switcher above them. Takes the place of `architectureDiagram`. */
  diagrams?: LabeledDiagram[];
  /** Step-by-step chains shown as tabs under the diagram. */
  workflows?: Workflow[];
  /** Heading above the workflow tabs. Defaults to "Per-source workflows". */
  workflowsTitle?: string;
  /** Large impact numbers shown as tiles under the diagram. */
  stats?: Stat[];
  /** Shows the collapsible "How Kafka works here" explainer under the diagram. */
  kafkaBasics?: boolean;
  summary: string;
  techStack: string[];
  /** Optional: the Key Features section is left out when empty. */
  keyFeatures?: string[];
  /** Optional: the Challenges and Impact section shows whichever of the two is present. */
  challenges?: string[];
  impact?: string[];
  /** Extra zigzag sections; each section's `placement` sets where it goes (default: the end). */
  sections?: DetailSection[];
  /** A closing pull quote, e.g. the project pitch. */
  pullQuote?: string;
};

/** Sections of an experience overview page: Role and Summary, Tech Stack, Key Contributions, Challenges and Impact. */
export type OverviewSection = "role" | "tech" | "contributions" | "impact";

export type Experience = {
  /** Used in the URL: /experience/<slug> */
  slug: string;
  company: string;
  role: string;
  startDate: string;
  /** A date such as "Jul 2023", or "Present". */
  endDate: string;
  location: string;
  companyUrl?: string;
  /** One line, shown on the home page timeline. */
  shortSummary: string;
  /** Diagram of the main system you worked on. */
  architectureDiagram?: ArchitectureDiagramSource;
  /** Several diagrams with a switcher above them. Takes the place of `architectureDiagram`. */
  diagrams?: LabeledDiagram[];
  /** Set to false to leave the diagram (or its placeholder) off the overview page. Defaults to true. */
  showOverviewDiagram?: boolean;
  /** Which overview sections to show, in order. Defaults to all four. */
  overviewSections?: OverviewSection[];
  /** Role, scope and what the company does. */
  summary: string;
  techStack: string[];
  /** Bullet points with metrics. */
  contributions: string[];
  challenges: string[];
  impact: string[];
  projects: ExperienceProject[];
};

// Newest first.
export const experience: Experience[] = [
  {
    slug: "parkengage",
    company: "ParkEngage Inc.",
    role: "Solution Engineer",
    startDate: "Aug 2025",
    endDate: "Oct 2026",
    location: "San Jose, CA",
    companyUrl: "https://www.parkengage.com", // TODO: confirm URL
    shortSummary:
      "Shipped production AI agents for customer support and on-call triage, plus the payment and license plate recognition services behind them.",
    // The overview stays short: each project page carries its own diagrams and detail.
    showOverviewDiagram: false,
    overviewSections: ["role", "tech"],
    summary:
      "ParkEngage builds software for parking operators, covering payments, gate hardware and license plate recognition. As a Solution Engineer I worked across AI and backend: I built and ran the AI agent that answers customer support conversations and the agent that triages on-call alerts, along with the payment and license plate recognition services underneath the product.",
    techStack: [
      "Python",
      "LangChain",
      "LangGraph",
      "LangSmith",
      "RAG",
      "pgvector",
      "FastAPI",
      "Kafka",
      "Redis",
      "PostgreSQL",
      "Kubernetes",
      "Prometheus",
      "GitHub Actions",
      "Slack API",
    ],
    contributions: [
      "Shipped a production AI support agent (LangChain, LangGraph) resolving 65% of 250+ daily customer conversations, saving support 2 hours a day at 99.9% uptime.",
      "Grounded answers in client policy docs with RAG on pgvector (92% retrieval accuracy); raised answer accuracy from 78% to 91% using a 200-question eval set run before every release.",
      "Automated on-call triage with a LangGraph agent that queries Prometheus metrics, logs, recent deploys and gate device health in parallel, posting root-cause diagnoses to Slack in under 3 minutes (down from about 25) for 85% of 200+ monthly alerts.",
      "Deployed the triage agent on Kubernetes as Kafka-driven workers autoscaled on consumer lag, with Postgres checkpointing, Slack-approved remediations via an allowlisted action service, and alert deduplication; auto-resolved 30% of incidents.",
      "Gated agent releases on LangSmith evals of replayed past incidents; exported agent health and cost metrics to Prometheus.",
      "Built FastAPI payment services handling 2M+ transactions a day on an event-driven Kafka, Redis and PostgreSQL workflow with idempotency keys and safe retries.",
      "Designed Kafka-based confidence routing for license plate recognition: high-confidence reads auto-processed, low-confidence reads sent to human review.",
      "Cut release time from 1 hour to 10 minutes with automated tests and CI/CD in GitHub Actions.",
    ],
    challenges: [
      "An AI agent talking to real customers has to be right, so every answer needed to be grounded in that client's own policy documents.",
      "Prompt and model changes can quietly make answers worse, so quality had to be measured before each release, not after.",
      "The cause of an alert could sit in metrics, logs, a recent deploy or a gate device in the field, and checking each by hand took about 25 minutes.",
      "Letting an agent fix things in production is risky, so it could only take allowlisted actions, and only after a person approved them in Slack.",
      "At millions of payments a day, retries are normal, and a retried request must never become a second charge.",
    ],
    impact: [
      "The support agent resolves 65% of 250+ daily conversations, saving the support team 2 hours a day at 99.9% uptime.",
      "Answer accuracy rose from 78% to 91%.",
      "Root-cause diagnoses reach Slack in under 3 minutes instead of about 25, for 85% of 200+ monthly alerts, and 30% of incidents now resolve automatically.",
      "Payment services handle 2M+ transactions a day.",
      "Releases take 10 minutes instead of 1 hour.",
    ],
    projects: [
      {
        slug: "ai-support-chat-agent",
        name: "AI Support Chat Agent",
        diagrams: [
          { label: "Architecture", diagram: parkengageChatbotArchitectureDiagram },
          { label: "Confirm then charge", diagram: parkengageChatbotPaymentDiagram },
          { label: "Quality checks", diagram: parkengageChatbotJudgeDiagram },
        ],
        stats: chatbotStats,
        workflows: chatbotFlows,
        workflowsTitle: "Flows",
        summary:
          "Built a multi-tenant AI support and purchase agent for ParkEngage with LangGraph. One graph serves 12 parking clients and two audiences: customers and client staff. Customers pick what they need from a menu, specialist agents handle the conversation, and the backend makes every decision that costs money. The agent resolved 65% of conversations without a human; the rest (refunds, double charges, coupon disputes) went to people by design. Client and user IDs always come from the login session, never from the model, and each client gets a small prompt overlay on a shared, locked base prompt.",
        techStack: ["Python", "LangGraph", "LangSmith", "openevals", "Chroma", "PostgreSQL", "Jira", "Slack"],
        sections: chatbotSections,
      },
      {
        slug: "payment-gateway",
        name: "Payment Gateway",
        architectureDiagram: parkengagePaymentsDiagram,
        kafkaBasics: true,
        summary:
          "Built FastAPI payment services handling 2M+ transactions a day on an event-driven Kafka, Redis and PostgreSQL workflow. Every payment event goes to one Kafka topic keyed by transaction ID, so each payment's events stay in order, while partitions let workers run in parallel.",
        techStack: ["Python", "FastAPI", "Kafka", "confluent-kafka", "Redis", "PostgreSQL", "Kubernetes", "Prometheus", "Grafana"],
        keyFeatures: [
          "Keyed partitioning: the same transaction ID always lands on the same partition.",
          "One consumer group, one worker per partition; messages processed one by one, in order, within each partition.",
          "Offsets committed only after a message is fully processed; consumers are idempotent (idempotency keys), so a crash just means safe reprocessing from the last committed offset.",
          "Temporary errors retried with backoff; a message that still fails goes to `payments-dlq` with its error, retry count, partition and offset, and the worker commits and moves on so one bad message never blocks a partition.",
          "A reconciliation job checks every dead-lettered payment against the payment processor: no double charges, no lost payments.",
        ],
        impact: ["2M+ transactions a day.", "No double charges.", "No lost payments."],
        sections: paymentsSections,
        pullQuote: paymentsPitch,
      },
      {
        slug: "kafka-lpr-pipeline",
        name: "Kafka LPR Pipeline",
        architectureDiagram: parkengageLprDiagram,
        kafkaBasics: true,
        summary:
          "Designed the Kafka architecture that turns license plate reads into parking citations. Reads come from officers' handheld devices in ungated lots and from fixed cameras; the backend treats every source the same, as one Kafka event per read. Fixed cameras just send a bigger, constant stream.",
        techStack: [
          "Python",
          "Kafka",
          "confluent-kafka",
          "Redis",
          "PostgreSQL",
          "AWS S3 (Object Lock)",
          "Kubernetes",
          "Prometheus",
          "Grafana",
        ],
        keyFeatures: [
          "Confidence routing: only uncertain reads reach a person, and every review becomes a training label.",
          "A violation is a suspicion; it becomes a citation only after the grace period, a late-payment recheck and an existing-ticket check all fail.",
          "Repeat reads of the same car are deduplicated (a Redis key on plate and location for about 15 minutes), so one car gets one violation, not twenty.",
          "Outbox pattern: a citation and its audit record are saved in one transaction, so a ticket never exists without its audit trail.",
          "Every worker retries, then sends failures to its own dead-letter topic; Prometheus and Grafana alert on consumer lag and dead-letter growth.",
        ],
        sections: lprSections,
      },
    ],
  },
  {
    slug: "accrete-ai",
    company: "Accrete AI",
    role: "Software Engineer",
    startDate: "Apr 2022",
    endDate: "Jul 2023",
    location: "Mumbai, India",
    companyUrl: "https://www.accrete.ai", // TODO: confirm URL
    shortSummary:
      "Built the data pipelines, NER models and Neo4j knowledge graph that exposed hidden supplier links for defense analysts.",
    architectureDiagram: argusPipelineDiagram,
    summary:
      "Accrete AI builds AI products for analysts. I worked on Argus, a platform that defense analysts use to track Chinese supplier networks. My work covered the pipelines that collect the raw data, the models that pull companies and their relationships out of text, and the graph and search layers analysts query.",
    techStack: [
      "Python",
      "Airflow",
      "AWS S3",
      "Transformers (NER)",
      "Neo4j",
      "Kafka",
      "PostgreSQL",
      "Elasticsearch",
    ],
    contributions: [
      "Built Airflow pipelines pulling 3M+ records a day from 5 source types (Chinese social media, company registries, stock filings, trade records, sanctions lists) into S3, with idempotent reruns, giving defense analysts daily visibility into Chinese supplier networks on the Argus platform.",
      "Fine-tuned a transformer NER model (F1 0.82 to 0.93) plus relationship extraction on translated Chinese and English text, feeding a Neo4j knowledge graph; surfaced 1,200+ companies with hidden ownership links to sanctioned entities, traced across 3+ hops.",
      "Cut duplicate company records from 18% to under 1% with partitioned Kafka consumers upserting on a unique match key in PostgreSQL, synced to Elasticsearch for search under 200ms.",
    ],
    challenges: [
      "Data came from 5 very different source types, from Chinese social media to sanctions lists, and much of it had to be translated first.",
      "The same company appears under many names and spellings, which creates duplicate records.",
      "Links to sanctioned entities are often hidden several ownership steps away.",
    ],
    impact: [
      "Defense analysts got daily visibility into Chinese supplier networks.",
      "1,200+ companies surfaced with hidden ownership links to sanctioned entities, traced across 3+ hops.",
      "Duplicate company records fell from 18% to under 1%, with search under 200ms.",
      "NER accuracy rose from F1 0.82 to 0.93.",
    ],
    projects: [
      {
        slug: "project-argus",
        name: "Project Argus",
        diagrams: [
          { label: "Pipeline", diagram: argusPipelineDiagram },
          { label: "Write path", diagram: argusWritePathDiagram },
        ],
        workflows: argusWorkflows,
        summary:
          "Built the data and ML pipelines behind Argus, a threat detection platform that gives defense analysts daily visibility into Chinese supplier networks. Every source feeds one knowledge graph, so a claim on social media about a person can reach the companies they direct in the registry.",
        techStack: [
          "Python",
          "Airflow",
          "AWS S3",
          "Transformers (NER)",
          "Relation extraction",
          "Neo4j",
          "Kafka",
          "PostgreSQL",
          "Elasticsearch",
          "Redis",
        ],
        keyFeatures: [
          "Airflow pipelines pulling 3M+ records a day from 5 source types into S3, with idempotent reruns.",
          "Two lanes: ML for free text (translation, NER, per-sentence relation classifier); direct field mapping for structured sources, treated as the most trusted evidence.",
          "One entity, one ID: mentions across sources resolve to the same node; matching claims merge onto one edge as growing evidence.",
          "Trust weighting: registries and filings over news over social media; reposts count once; conflicting claims are kept side by side, and edges track first and last seen.",
          "Risk spreads through the graph: a newly listed entity flags its owners, subsidiaries and trade partners.",
        ],
        challenges: [
          "Noisy translated Chinese text.",
          "Resolving many spellings of the same company.",
          "Deduplicating records across sources.",
          "Tracing ownership several tiers deep.",
        ],
        impact: [
          "NER F1 raised from 0.82 to 0.93.",
          "1,200+ companies surfaced with hidden ownership links to sanctioned entities, traced across 3+ hops.",
          "Duplicate company records cut from 18% to under 1%.",
          "Search under 200 ms.",
        ],
        sections: argusSections,
      },
    ],
  },
  {
    slug: "fin-rise",
    company: "Fin Rise DMCC",
    role: "Software Engineer",
    startDate: "Oct 2019",
    endDate: "Mar 2022",
    location: "Mumbai, India",
    // companyUrl: "TODO: add the company website",
    shortSummary:
      "Built a real-time risk gateway and live P&L streaming for 100+ traders, holding 99.95% uptime.",
    architectureDiagram: finRiseRiskDiagram,
    summary:
      "Fin Rise DMCC runs a crypto trading desk, and I was one of its three engineers. I built the systems that kept its traders inside their risk limits: a real-time risk gateway, the exchange price feeds behind live profit and loss (P&L), and the deployment pipeline that shipped them safely.",
    techStack: [
      "Python (asyncio)",
      "gRPC",
      "Redis",
      "WebSockets",
      "Docker",
      "AWS EKS",
      "Jenkins",
      "Prometheus",
      "Grafana",
    ],
    contributions: [
      "Built a real-time risk gateway enforcing size, leverage and loss limits at p99 under 50ms for 100+ traders, cutting monthly breaches from 40+ to under 5.",
      "Designed per-exchange asyncio WebSocket adapters streaming prices into Redis for live P&L, scaling from 5 to 100+ traders and absorbing 10x spikes in the May 2021 crash.",
      "Shipped Docker services to AWS EKS via Jenkins with canary releases gated on a 4-year price replay, holding 99.95% uptime with Prometheus and Grafana alerting.",
    ],
    challenges: [
      "Risk checks sit in the path of every order, so they had to be fast enough that traders never noticed them.",
      "Every exchange has its own WebSocket API and quirks.",
      "Markets spike without warning: the May 2021 crash brought 10x the usual traffic.",
      "A bad release in a trading system costs real money, so every change had to be proven before going live.",
    ],
    impact: [
      "Monthly limit breaches fell from 40+ to under 5.",
      "Risk checks run at p99 under 50ms for 100+ traders.",
      "The platform grew from 5 to 100+ traders and absorbed 10x spikes in the May 2021 crash.",
      "99.95% uptime, with Prometheus and Grafana alerting.",
    ],
    projects: [
      {
        slug: "risk-management-system",
        name: "Risk Management System",
        architectureDiagram: finRiseRiskDiagram,
        summary:
          "One of three engineers on a crypto trading desk. Owned the real-time risk management system that tracked positions, leverage and P&L for 100+ traders across 5 exchanges, blocked orders that broke size, leverage or daily loss limits, and froze accounts at their loss limit. Monthly breaches fell from 40+ to under 5, at 99.95% uptime.",
        techStack: [
          "Python (asyncio)",
          "gRPC",
          "WebSockets",
          "Redis",
          "C++ (spread engine)",
          "Docker",
          "AWS EKS",
          "ECR",
          "Jenkins",
          "Prometheus",
          "Grafana",
          "Alertmanager",
        ],
        keyFeatures: [
          "Pre-trade checks for size, leverage and daily loss limits at p99 under 50 ms.",
          "Two-tier kill switch: a soft limit freezes the account in Redis, cancels open orders and alerts a risk manager; a hard limit closes all positions automatically, hedged pairs together, riskiest first.",
          "P&L valued per exchange using that exchange's own live price, never averaged: `long = qty × (price − avg entry)`, `short = qty × (avg entry − price)`.",
          "Risk engine runs four async tasks side by side: event reader, a recalculator every 100 ms over only positions hit by changed prices, a limit checker, and a batched Redis writer (about 10,000 small calculations a second).",
        ],
        challenges: [
          "May 2021 crash, a 10x spike: kept only the latest price per coin instead of queuing, handled fills separately so they never waited behind prices, and batched Redis writes; feed lag stayed low throughout.",
          "Failure handling: fail closed if Redis is unreadable, Multi-AZ failover in seconds, rebuild positions from exchange APIs before trading resumes; never resend a timed-out order, query it by client order ID; a failed arbitrage leg is retried or the filled leg closed.",
          "Safe releases: a 4-year price replay (including the March 2020 and May 2021 crashes) gates every Jenkins release; the checker uses a canary routed by a Redis `canary_traders` list, rolled back in about a second by emptying the list.",
        ],
        impact: [
          "Breaches cut from 40+ to under 5 a month.",
          "Scaled from 5 to 100+ traders.",
          "99.95% uptime (about 22 minutes of downtime a month).",
          "p99 check latency under 50 ms.",
        ],
      },
    ],
  },
];

export function getExperience(slug: string): Experience | undefined {
  return experience.find((job) => job.slug === slug);
}
