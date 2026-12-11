import { experience, getExperience } from "@/data/experience";
import { site } from "@/data/site";
import { ogContentType, ogSize, renderOgImage } from "@/lib/ogImage";

// The link-preview image for /experience/<slug>, generated at build time.
export const alt = `Link preview for a role in ${site.name}'s work experience`;
export const size = ogSize;
export const contentType = ogContentType;
export const dynamicParams = false;

export function generateStaticParams() {
  return experience.map((job) => ({ slug: job.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = getExperience(slug);
  if (!job) return new Response("Not found", { status: 404 });

  return renderOgImage({
    eyebrow: "Experience",
    title: job.company,
    subtitle: `${job.role} · ${job.startDate} – ${job.endDate}`,
  });
}
