import type { MetadataRoute } from "next";
import { experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...projects.filter((project) => project.featured).map((project) => `/projects/${project.slug}`),
    ...experience.flatMap((job) => [
      `/experience/${job.slug}`,
      ...job.projects.map((project) => `/experience/${job.slug}/${project.slug}`),
    ]),
  ];
  return paths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
