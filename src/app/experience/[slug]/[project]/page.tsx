import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperienceDetail } from "@/components/detail/ExperienceDetail";
import { PageTransition } from "@/components/PageTransition";
import { experience, getExperience } from "@/data/experience";
import { firstSentence, shareMetadata } from "@/lib/shareMetadata";

// Deep links such as /experience/parkengage/payment-gateway, all generated at build time.
export const dynamicParams = false;

export function generateStaticParams() {
  return experience.flatMap((job) => job.projects.map((project) => ({ slug: job.slug, project: project.slug })));
}

function find(slug: string, projectSlug: string) {
  const job = getExperience(slug);
  const project = job?.projects.find((item) => item.slug === projectSlug);
  return job && project ? { job, project } : undefined;
}

export async function generateMetadata({ params }: PageProps<"/experience/[slug]/[project]">): Promise<Metadata> {
  const { slug, project: projectSlug } = await params;
  const match = find(slug, projectSlug);
  if (!match) return { title: "Project not found" };

  const { job, project } = match;
  // One-line description from the summary's first sentence; the image comes from ./opengraph-image.tsx.
  return shareMetadata({
    title: `${project.name} at ${job.company}`,
    description: firstSentence(project.summary),
    path: `/experience/${job.slug}/${project.slug}`,
  });
}

export default async function ExperienceProjectPage({ params }: PageProps<"/experience/[slug]/[project]">) {
  const { slug, project: projectSlug } = await params;
  const match = find(slug, projectSlug);
  if (!match) notFound();

  return (
    <PageTransition>
      <ExperienceDetail job={match.job} project={match.project} />
    </PageTransition>
  );
}
