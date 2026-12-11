import { getProject, projects } from "@/data/projects";
import { site } from "@/data/site";
import { ogContentType, ogSize, renderOgImage } from "@/lib/ogImage";

// The link-preview image for /projects/<slug>, generated at build time.
export const alt = `Link preview for a project by ${site.name}`;
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return new Response("Not found", { status: 404 });

  return renderOgImage({ eyebrow: "Project", title: project.title, subtitle: project.tags.join(" · ") });
}
