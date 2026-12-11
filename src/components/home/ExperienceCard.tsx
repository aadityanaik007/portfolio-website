import Link from "next/link";
import { ViewTransition } from "react";
import type { Experience } from "@/data/experience";
import { ArrowUpRightIcon } from "../Icons";

/** One row of the experience list. The whole row links to /experience/<slug>. */
export function ExperienceCard({ job }: { job: Experience }) {
  return (
    <article className="group relative grid gap-4 py-8 md:grid-cols-[12rem_1fr_auto] md:items-center md:gap-10 md:py-10">
      <p className="type-caption text-muted">
        {job.startDate} – {job.endDate}
        <br />
        {job.location}
      </p>

      <div>
        {/* The link's ::after covers the whole row. Keep transforms off the heading (they would
            shrink the overlay to it); the hover slide lives on the inner text instead. */}
        <h3 className="type-heavy text-4xl leading-[0.9] md:text-6xl">
          <Link
            href={`/experience/${job.slug}`}
            transitionTypes={["nav-forward"]}
            data-cursor="view"
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--focus)]"
          >
            <ViewTransition name={`experience-${job.slug}`} share="morph" default="none">
              <span className="inline-block transition-[translate] duration-500 ease-out-expo group-hover:translate-x-2">
                {job.company}
              </span>
            </ViewTransition>
          </Link>
        </h3>
        <p className="type-serif mt-2 text-2xl leading-none text-muted md:text-3xl">{job.role}</p>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{job.shortSummary}</p>
      </div>

      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-md bg-accent text-accent-contrast transition-transform duration-500 ease-out-expo group-hover:rotate-45"
      >
        <ArrowUpRightIcon size={20} />
      </span>
    </article>
  );
}
