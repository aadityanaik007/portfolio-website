import type { Metadata } from "next";
import { site } from "@/data/site";

/** The first sentence of a text, for one-line link descriptions. "Inc. builds" does not end a sentence. */
export function firstSentence(text: string): string {
  const match = text.match(/^.+?[.!?](?=\s+[A-Z(“"]|$)/);
  return (match ? match[0] : text).trim();
}

type ShareMetadataInput = {
  /** Page title; the browser tab adds the site name through the root title template. */
  title: string;
  /** One line, shown under the link preview. */
  description: string;
  /** Path of the page, e.g. "/projects/ai-incident-lab". */
  path: string;
};

/**
 * Title, description and link-preview metadata for a detail page. The preview image itself
 * comes from the route's opengraph-image.tsx, which Next.js adds automatically.
 * A page's `openGraph` replaces the root layout's, so the site name is set again here.
 */
export function shareMetadata({ title, description, path }: ShareMetadataInput): Metadata {
  const shareTitle = `${title} · ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", siteName: site.name, title: shareTitle, description, url: path },
    twitter: { card: "summary_large_image", creator: site.xHandle, title: shareTitle, description },
  };
}
