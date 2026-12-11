export type Achievement = {
  title: string;
  /** Free text, e.g. "Apr 2025" or "Apr 2025 to Apr 2028". */
  date: string;
  description: string;
  link?: string;
  /** Shown as a small badge. Defaults to "highlight". */
  kind?: "highlight" | "certification";
};

export const achievements: Achievement[] = [
  {
    title: "AI-powered customer insights dashboard",
    date: "2025", // TODO: confirm date
    description:
      "Built an AI-powered customer insights dashboard with LangChain and Power BI.",
  },
  {
    title: "40% lower latency on real-time market data",
    date: "2021", // TODO: confirm date
    description: "Cut latency of a real-time market data pipeline by 40%.",
  },
  {
    title: "Backend architecture for 3 production AI apps",
    date: "2026", // TODO: confirm date
    description:
      "Co-led backend architecture for 3 production AI applications running at 99.9% uptime.",
  },
  {
    title: "AWS Certified Developer, Associate",
    date: "Apr 2025 to Apr 2028",
    description: "Amazon Web Services certification for building and deploying applications on AWS.",
    kind: "certification",
    // link: "TODO: add your Credly verification link",
  },
  {
    title: "NVIDIA: Building RAG Agents with LLMs",
    date: "Feb 2025",
    description: "NVIDIA Deep Learning Institute course on building retrieval-augmented agents with large language models.",
    kind: "certification",
    // link: "TODO: add your certificate link",
  },
];
