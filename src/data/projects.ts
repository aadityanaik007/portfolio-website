import type { DetailSection } from "./content";
import { aiIncidentLabDiagram } from "./diagrams/ai-incident-lab";
import { aiPrReviewAgentDiagram } from "./diagrams/ai-pr-review-agent";
import type { ArchitectureDiagramSource, LabeledDiagram, Workflow } from "./diagrams/types";
import { samplePipelineDiagram } from "./diagrams/sample-pipeline";

export type ResearchInspiration = {
  paperTitle: string;
  /** Short name shown on the home page card, e.g. "CodeReviewer". Defaults to the title before its colon. */
  shortName?: string;
  authors: string;
  year: number;
  /** Link to arXiv or the publisher. Anything that isn't an http(s) URL is shown as "link coming soon". */
  paperUrl: string;
  /** A short personal note on what caught your interest. Hidden when left out. */
  whyItIntrigued?: string;
  /** Which part of the paper the project builds on, and what you changed or extended. Hidden when left out. */
  whatIImplemented?: string;
};

export type Project = {
  /** Used in the URL: /projects/<slug> */
  slug: string;
  title: string;
  /** Shown on the home page card. */
  shortDescription: string;
  /** Leave out until the repo is public: the GitHub links are hidden without it. */
  githubUrl?: string;
  liveUrl?: string;
  /** Only featured projects appear on the home page. */
  featured: boolean;
  /** Main technologies, shown as badges. */
  tags: string[];
  /** A diagram defined as data (src/data/diagrams) or an image path in /public. The Architecture row is hidden without one. */
  architectureDiagram?: ArchitectureDiagramSource;
  /** Several diagrams with a switcher above them. Takes the place of `architectureDiagram`. */
  diagrams?: LabeledDiagram[];
  /** Step-by-step chains shown as tabs under the diagram. */
  workflows?: Workflow[];
  summary: string;
  techStack: string[];
  keyFeatures: string[];
  challenges: string[];
  learnings?: string[];
  /** Measured results only. The Impact section is hidden when this is empty. */
  impact?: string[];
  /** One paper, or several when a project draws on more than one. */
  inspiredBy?: ResearchInspiration | ResearchInspiration[];
  /** Extra zigzag sections after Challenges and Impact. */
  sections?: DetailSection[];
};

const LOREM_SUMMARY =
  "Placeholder summary. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

const LOREM_FEATURES = [
  "Placeholder feature: lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Placeholder feature: sed do eiusmod tempor incididunt ut labore et dolore.",
  "Placeholder feature: ut enim ad minim veniam, quis nostrud exercitation.",
];

const LOREM_CHALLENGES = [
  "Placeholder challenge: duis aute irure dolor in reprehenderit in voluptate velit esse.",
  "Placeholder challenge: excepteur sint occaecat cupidatat non proident.",
];

const LOREM_LEARNINGS = [
  "Placeholder learning: sunt in culpa qui officia deserunt mollit anim id est laborum.",
];

export const projects: Project[] = [
  {
    slug: "ai-incident-lab",
    title: "AI Incident Lab",
    shortDescription:
      "AI-powered incident simulation and root-cause analysis using LLM tool calling, RAG, Prometheus and failure injection.",
    githubUrl: "https://github.com/aadityanaik007/ai-incident-lab",
    featured: true,
    tags: ["LLM tool calling", "RAG", "Prometheus", "Failure injection"],
    architectureDiagram: aiIncidentLabDiagram,
    summary:
      "An incident-response simulator where an LLM diagnoses failures across APIs, databases and Redis. It correlates Prometheus metrics, logs, database state and Redis activity, and retrieves operational runbooks to suggest fixes.",
    techStack: [
      "Python",
      "FastAPI",
      "Groq",
      "RAG",
      "Sentence Transformers",
      "PostgreSQL",
      "Redis",
      "Prometheus",
      "Docker",
    ],
    keyFeatures: [
      "Failure injection across services.",
      "One diagnosis built from all signals.",
      "RAG over runbooks to guide the fix.",
      "A 30-scenario evaluation scored against known ground truth.",
    ],
    challenges: [
      "Telling the root cause from the symptoms when one failure sets off alerts in several services.",
      "Keeping the LLM's diagnosis tied to the evidence it was given.",
    ],
    impact: [
      "93% right component, 90% right failure type and 87% complete diagnosis across 30 injected failures.",
    ],
  },
  {
    slug: "ai-pr-reviewer",
    title: "AI PR Review Agent",
    shortDescription:
      "A GitHub Action that reviews pull requests and comments inline on bugs and security issues.",
    githubUrl: "https://github.com/aadityanaik007/project-practice",
    featured: true,
    tags: ["GitHub Actions", "Code review", "Security", "LLM"],
    architectureDiagram: aiPrReviewAgentDiagram,
    summary:
      "An AI code reviewer that runs on every pull request through GitHub Actions. It reads the diff, finds bugs and security issues, writes missing unit tests and posts its findings as PR comments, so reviewers can focus on design.",
    techStack: ["Python", "LangGraph", "LangSmith", "Claude API", "GitHub Actions", "Semgrep"],
    keyFeatures: [
      "Three agents (bugs, tests, security) run in parallel on the same diff.",
      "Semgrep findings are explained by the LLM, with false positives dropped.",
      "Suggested tests are run before they're posted.",
      "It only comments, and never merges.",
    ],
    challenges: [
      "Early versions flagged style nits instead of real bugs, so every review was traced in LangSmith, dismissed comments were tracked, and severity thresholds and repo rules were added.",
      "Large diffs are reviewed file by file, skipping lockfiles and generated code.",
    ],
    impact: ["22% fewer noisy comments."],
    inspiredBy: {
      paperTitle: "CodeReviewer: Pre-Training for Automating Code Review Activities",
      shortName: "CodeReviewer",
      authors: "Li et al.",
      year: 2022,
      paperUrl: "https://arxiv.org/abs/2203.09095",
      whyItIntrigued:
        "It splits review into separate jobs: deciding whether a change needs a comment, then writing the comment.",
      whatIImplemented:
        "The same split, using LLM agents instead of a fine-tuned model, plus security scanning and test writing.",
    },
  },
  {
    slug: "agentic-financial-rag",
    title: "Agentic RAG for Financial Document Analysis",
    shortDescription:
      "Multi-agent RAG that pulls structured data from SEC filings and answers questions with page-level citations.",
    featured: true,
    tags: ["Python", "LangGraph", "RAG", "Pydantic"],
    summary:
      "A LangGraph system that reads 10-K filings, extracts key figures and risk factors into typed records, and answers analyst questions with citations. Every answer is checked against its source before it's returned.",
    techStack: ["Python", "LangChain", "LangGraph", "Chroma", "Pydantic"],
    keyFeatures: [
      "Section-aware ingestion of 20+ filings (Risk Factors, MD&A, financial statements).",
      "Chroma retrieval filtered by company, year and section.",
      "Questions are routed by type (lookup, comparison, calculation), with a calculator tool so the LLM never does math itself.",
      "Query rewriting when retrieval misses.",
      "Pydantic-validated extraction.",
      "A final citation check that regenerates unsupported claims.",
    ],
    challenges: [
      "Long filings with tables that lose structure when chunked.",
      "Numbers that need exact matches, not semantic ones.",
      "Stopping confident answers that the source doesn't support.",
    ],
    // Impact is hidden until the eval produces real numbers. PLACEHOLDERS from an earlier
    // resume draft, not measured: 95% extraction accuracy; unsupported answers cut from
    // 18% to 4%. Once measured, add them here as `impact: ["..."]`.
    inspiredBy: {
      paperTitle: "FinanceBench: A New Benchmark for Financial Question Answering",
      shortName: "FinanceBench",
      authors: "Islam et al.",
      year: 2023,
      paperUrl: "https://arxiv.org/abs/2311.11944",
    },
  },
  {
    slug: "patient-care-platform",
    title: "Patient Care Management & Analytics Platform",
    shortDescription:
      "Full-stack app for care teams to track appointments, find preventive care gaps and view clinical metrics.",
    featured: true,
    tags: ["React", "TypeScript", "FastAPI", "PostgreSQL", "AWS"],
    summary:
      "A web app where care teams manage appointments, see which patients are overdue for preventive care, and track clinic metrics on a dashboard. It runs entirely on synthetic patient data, so there's no real health information.",
    techStack: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Docker", "AWS"],
    keyFeatures: [
      "Appointment tracking.",
      "A care-gap worklist driven by configurable rules, for example diabetic patients overdue for an A1c test.",
      "Clinical metric charts.",
      "Role-based views.",
      "A containerized deploy on AWS.",
    ],
    challenges: [
      "Keeping large patient lists fast.",
      "Expressing care-gap rules as config instead of hard-coded logic.",
      "Realistic data without real patients.",
    ],
    // Impact is hidden until measured, for example the load-time change from lazy
    // loading and memoization. Add it here as `impact: ["..."]`.
  },
  {
    // Not featured: proves filtering works (it never appears on the home page or in the
    // sitemap), and hosts the sample diagram so you can test <ArchitectureDiagram /> at
    // /projects/project-four. Placeholder text on purpose.
    slug: "project-four",
    title: "Project Four",
    shortDescription:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Hidden from the home page.",
    githubUrl: "https://github.com/aadityanaik007/project-four",
    featured: false,
    tags: ["Placeholder", "Lorem", "Ipsum"],
    architectureDiagram: samplePipelineDiagram,
    summary: LOREM_SUMMARY,
    techStack: ["Lorem", "Ipsum", "Dolor"],
    keyFeatures: LOREM_FEATURES,
    challenges: LOREM_CHALLENGES,
    learnings: LOREM_LEARNINGS,
  },
];

export const featuredProjects = projects.filter((project) => project.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
