import { site } from "@/data/site";
import { Container } from "../Container";
import { Contours } from "../Contours";
import { Marquee } from "../Marquee";
import { Reveal } from "../Reveal";
import { SplitText } from "../SplitText";

/** Dark olive statement section: the bio as a headline, focus areas, and the tech ticker. */
export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      data-tone="dark"
      className="tone-olive relative isolate overflow-hidden bg-bg pt-28 text-fg md:pt-40"
    >
      <Contours variant="b" />
      <Container>
        <p className="type-caption flex items-center justify-center gap-2 text-muted">
          <span className="text-accent-ink">01</span>
          <span aria-hidden="true">/</span>
          <span>About</span>
        </p>
        <h2
          id="about-title"
          className="type-heavy mx-auto mt-6 max-w-6xl text-center text-[2.3rem] leading-[0.9] sm:text-5xl md:text-6xl lg:text-[5.4rem]"
        >
          <SplitText text={site.statement} />
        </h2>
        <Reveal className="mt-8 text-center">
          <p aria-hidden="true" className="font-script text-6xl leading-none text-accent md:text-7xl">
            {site.firstName}
          </p>
        </Reveal>

        <Reveal className="mt-20 md:mt-28">
          <h3 className="type-caption text-muted">Focus areas</h3>
          <dl className="mt-6 grid gap-x-8 gap-y-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-5">
            {site.focusAreas.map((area) => (
              <div key={area.title}>
                <dt className="type-heavy text-xl leading-none">{area.title}</dt>
                <dd className="mt-3 text-sm leading-relaxed text-muted">{area.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>

      <Marquee items={site.techStack} label="Tech stack" className="mt-20 border-t border-line md:mt-28" />
    </section>
  );
}
