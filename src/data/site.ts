export const site = {
  name: "Aaditya Naik",
  firstName: "Aaditya",
  lastName: "Naik",
  title: "Solution Engineer",
  headline: "Full-Stack Software Engineer (Python, MERN, DevOps, AI)",
  tagline:
    "I build scalable backends, AI agents and cloud systems that hold up in production.",
  description:
    "Aaditya Naik is a full-stack software engineer in San Jose, California, working across Python, MERN, DevOps and AI.",
  bio: "Full-stack engineer who builds scalable, efficient systems, with experience in AI-driven applications, backend architecture and cloud computing.",
  /** The bio as a big headline: words in *asterisks* are set in serif capitals. */
  statement:
    "Full-stack engineer who builds *scalable*, efficient systems, with experience in *AI-driven* applications, backend architecture and *cloud* computing.",
  location: "San Jose, California",
  relocation: "Open to relocate",
  school: "California State University, Fullerton",
  email: "aaditya.work.mail@gmail.com",
  // TODO: add your resume as public/resume.pdf (or point this at a hosted copy).
  resumeUrl: "/resume.pdf",
  /**
   * Colour treatment for the hero photo (public/me.png):
   * - "natural": full colour
   * - "duotone": olive and cream, matching the dark sections
   * - "mono": black and white, turning to colour on hover
   */
  portraitTreatment: "natural" as "natural" | "duotone" | "mono",
  links: {
    github: "https://github.com/aadityanaik007",
    linkedin: "https://www.linkedin.com/in/aadityasnaik",
    x: "https://x.com/cryptoAadi",
  },
  xHandle: "@cryptoAadi",
  focusAreas: [
    {
      title: "Backend APIs",
      items: ["Python", "Django", "FastAPI", ".NET"],
    },
    {
      title: "AI and ML",
      items: ["LangChain", "LangGraph", "Bedrock", "OpenAI"],
    },
    {
      title: "Cloud and DevOps",
      items: ["AWS", "Kubernetes"],
    },
    {
      title: "Data engineering",
      items: ["SQL", "Redis", "Elasticsearch"],
    },
    {
      title: "Frontend",
      items: ["React", "Next.js", "TypeScript", "D3.js"],
    },
  ],
  techStack: [
    "Python",
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Flutter",
    "GraphQL",
    "Kubernetes",
    "AWS",
    "Firebase",
    "Airflow",
    "Jenkins",
    "Nginx",
    "PostgreSQL",
    "Redis",
    "MySQL",
    "DynamoDB",
    "GitHub Actions",
  ],
} as const;

/**
 * Absolute site URL, used for SEO metadata, the sitemap and link previews (server only).
 * Set NEXT_PUBLIC_SITE_URL once you have a custom domain. Otherwise Vercel and Netlify
 * builds use the production address those hosts provide.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : // Netlify sets URL to the site's main address during builds.
      (process.env.NETLIFY === "true" && process.env.URL) || "http://localhost:3000");
