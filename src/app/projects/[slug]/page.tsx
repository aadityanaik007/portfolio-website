import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/detail/ProjectDetail";
import { PageTransition } from "@/components/PageTransition";
import { getProject, projects } from "@/data/projects";
import { shareMetadata } from "@/lib/shareMetadata";

// Every project page is generated at build time. Unknown slugs return a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };

  // The preview image comes from ./opengraph-image.tsx.
  return shareMetadata({
    title: project.title,
    description: project.shortDescription,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <PageTransition>
      <ProjectDetail project={project} />
    </PageTransition>
  );
}
