import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperienceDetail } from "@/components/detail/ExperienceDetail";
import { PageTransition } from "@/components/PageTransition";
import { experience, getExperience } from "@/data/experience";
import { shareMetadata } from "@/lib/shareMetadata";

// Every experience page is generated at build time. Unknown slugs return a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return experience.map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({ params }: PageProps<"/experience/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = getExperience(slug);
  if (!job) return { title: "Experience not found" };

  // The preview image comes from ./opengraph-image.tsx.
  return shareMetadata({
    title: `${job.role} at ${job.company}`,
    description: job.shortSummary,
    path: `/experience/${job.slug}`,
  });
}

export default async function ExperiencePage({ params }: PageProps<"/experience/[slug]">) {
  const { slug } = await params;
  const job = getExperience(slug);
  if (!job) notFound();

  return (
    <PageTransition>
      <ExperienceDetail job={job} />
    </PageTransition>
  );
}
