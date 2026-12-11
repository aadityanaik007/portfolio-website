import { experience, getExperience } from "@/data/experience";
import { site } from "@/data/site";
import { ogContentType, ogSize, renderOgImage } from "@/lib/ogImage";

// The link-preview image for /experience/<slug>/<project>, generated at build time.
export const alt = `Link preview for a system ${site.name} built at work`;
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;

export function generateStaticParams() {
  return experience.flatMap((job) => job.projects.map((project) => ({ slug: job.slug, project: project.slug })));
}

export default async function Image({ params }: { params: Promise<{ slug: string; project: string }> }) {
  const { slug, project: projectSlug } = await params;
  const job = getExperience(slug);
  const project = job?.projects.find((item) => item.slug === projectSlug);
  if (!job || !project) return new Response("Not found", { status: 404 });

  return renderOgImage({
    eyebrow: job.company,
    title: project.name,
    subtitle: project.techStack.slice(0, 5).join(" · "),
  });
}
