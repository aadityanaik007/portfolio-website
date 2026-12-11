import { Reveal } from "../Reveal";

/** A large closing quote, e.g. the one-paragraph pitch for a project. */
export function PullQuote({ text, caption = "The pitch" }: { text: string; caption?: string }) {
  return (
    <Reveal>
      <figure className="mx-auto mt-20 max-w-4xl md:mt-28">
        <figcaption className="type-caption flex items-center gap-2 text-accent-ink">
          <span aria-hidden="true" className="h-px w-8 bg-current" />
          {caption}
        </figcaption>
        <blockquote className="mt-4">
          {/* In the flow (not absolute) so it never overlaps the caption on narrow screens */}
          <span
            aria-hidden="true"
            className="type-serif block h-10 select-none text-[7rem] leading-[0.9] text-accent md:h-14 md:text-[9rem]"
          >
            “
          </span>
          <p className="type-serif text-3xl leading-[1.08] normal-case tracking-[-0.02em] md:text-[2.75rem]">{text}</p>
        </blockquote>
      </figure>
    </Reveal>
  );
}
