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
  /** A short personal note on what caught your interest. */
  whyItIntrigued: string;
  /** Which part of the paper the project builds on, and what you changed or extended. */
  whatIImplemented: string;
};

export type Project = {
  /** Used in the URL: /projects/<slug> */
  slug: string;
  title: string;
  /** Shown on the home page card. */
  shortDescription: string;
  githubUrl: string;
  liveUrl?: string;
  /** Only featured projects appear on the home page. */
  featured: boolean;
  /** Main technologies, shown as badges. */
  tags: string[];
  /** A diagram defined as data (src/data/diagrams) or an image path in /public. */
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
