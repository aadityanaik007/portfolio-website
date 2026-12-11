import { education } from "@/data/education";
import { Container } from "../Container";
import { Reveal } from "../Reveal";

/** A deliberately small section: two rows, no oversized heading. */
export function EducationSection() {
  return (
    <section id="education" aria-labelledby="education-title" className="pb-12 md:pb-20">
      <Container>
        <div className="grid gap-6 md:grid-cols-[12rem_1fr] md:gap-10">
          <h2 id="education-title" className="type-caption flex items-center gap-2 text-muted md:pt-7">
            <span className="text-accent-ink">04</span>
            <span aria-hidden="true">/</span>
            <span>Education</span>
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {education.map((item, index) => (
              <li key={item.degree}>
                <Reveal
                  delay={index * 0.05}
                  className="flex flex-col gap-2 py-6 md:flex-row md:items-baseline md:justify-between md:gap-8"
                >
                  <div>
                    <h3 className="type-heavy text-2xl leading-none md:text-3xl">{item.degree}</h3>
                    <p className="type-serif mt-1 text-xl text-muted">{item.school}</p>
                  </div>
                  <p className="type-caption shrink-0 text-muted">
                    {item.startDate} – {item.endDate}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
