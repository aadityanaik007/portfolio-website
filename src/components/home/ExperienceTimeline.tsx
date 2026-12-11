import { experience } from "@/data/experience";
import { Container } from "../Container";
import { Contours } from "../Contours";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";
import { ExperienceCard } from "./ExperienceCard";

export function ExperienceTimeline() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative isolate overflow-hidden py-28 md:py-40">
      <Contours variant="a" flip="x" />
      <Container>
        <SectionHeading
          id="experience-title"
          index="02"
          eyebrow="Work experience"
          title="Work *experience*"
          script="Shipped"
          aside="Newest first. Open a role to see the systems behind it, with architecture diagrams and the numbers."
        />

        <ol className="border-t border-fg/80">
          {experience.map((job, index) => (
            <li key={job.slug} className="border-b border-line">
              <Reveal delay={index * 0.05}>
                <ExperienceCard job={job} />
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
