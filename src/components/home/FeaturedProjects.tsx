import { featuredProjects } from "@/data/projects";
import { Container } from "../Container";
import { Contours } from "../Contours";
import { SectionHeading } from "../SectionHeading";
import { ProjectCard } from "./ProjectCard";

/** Only projects with `featured: true` in src/data/projects.ts appear here. */
export function FeaturedProjects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      data-tone="dark"
      className="tone-night relative isolate overflow-hidden rounded-t-[50%_5vw] rounded-b-[50%_5vw] bg-bg py-32 text-fg md:py-44"
    >
      <Contours variant="b" flip="y" />
      <Container>
        <SectionHeading
          id="projects-title"
          index="06"
          eyebrow="Featured projects"
          title="Selected *work*"
          script="Built"
          aside="Hand-picked builds, each linked to its repo. Open one for the architecture, the paper behind it and what I learned."
        />
        <ul className="grid gap-6 md:grid-cols-2">
          {featuredProjects.map((project, index) => (
            <li key={project.slug} className="md:even:mt-24">
              <ProjectCard project={project} index={index} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
