import { achievements } from "@/data/achievements";
import { Container } from "../Container";
import { ArrowUpRightIcon, AwardIcon, SparkIcon } from "../Icons";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";

export function Achievements() {
  return (
    <section id="achievements" aria-labelledby="achievements-title" className="py-24 md:py-36">
      <Container>
        <SectionHeading
          id="achievements-title"
          index="05"
          eyebrow="Recent achievements"
          title="Highlights *and* certifications"
        />

        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {achievements.map((item, index) => {
            const isCert = item.kind === "certification";
            const Icon = isCert ? AwardIcon : SparkIcon;
            return (
              <li key={item.title}>
                <Reveal delay={(index % 3) * 0.08} className="h-full">
                  <article className="flex h-full flex-col border-t border-fg/80 pt-5">
                    <p className="type-caption flex items-center gap-2 text-muted">
                      <Icon size={13} className="text-accent-ink" />
                      {isCert ? "Certification" : "Highlight"}, <time>{item.date}</time>
                    </p>
                    <h3 className="type-heavy mt-5 text-3xl leading-[0.92]">{item.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted">{item.description}</p>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="type-caption mt-auto inline-flex items-center gap-1.5 pt-6 hover:underline"
                      >
                        View details
                        <ArrowUpRightIcon size={13} />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
