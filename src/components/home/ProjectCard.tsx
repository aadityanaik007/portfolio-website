"use client";

import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import type { Project } from "@/data/projects";
import { paperShortName, papersOf } from "@/lib/papers";
import { GitHubIcon } from "../Icons";
import { NotchedFrame } from "../NotchedFrame";
import { TagList } from "../TagList";
import { ProjectArt } from "./ProjectArt";

type ProjectCardProps = {
  project: Project;
  index: number;
};

const TAB_WIDTH = 210;
const TAB_DEPTH = 40;

/**
 * A folder-tab card. The whole card links to /projects/<slug> (a stretched link on the
 * title); the GitHub icon sits above that link and opens the repo in a new tab.
 */
export function ProjectCard({ project, index }: ProjectCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Cards in the second column drift a little more, so the grid feels staggered.
  const range = index % 2 === 1 ? 50 : 18;
  const drift = useTransform(scrollYProgress, [0, 1], [range, -range]);
  const number = String(index + 1).padStart(2, "0");
  const papers = papersOf(project);

  return (
    <m.div ref={ref} style={{ y: reduceMotion ? 0 : drift }} className="h-full">
      <m.article
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: (index % 2) * 0.08 }}
        className="group relative isolate flex h-full flex-col p-4 sm:p-5"
        style={{ paddingBottom: TAB_DEPTH + 24 }}
      >
        <NotchedFrame
          shape="tab-bottom-right"
          tabWidth={TAB_WIDTH}
          tabDepth={TAB_DEPTH}
          className="fill-surface stroke-line group-hover:stroke-accent"
        />

        {/* Artwork, with the GitHub link above the card-wide link overlay */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-bg">
          <ProjectArt
            seed={project.slug}
            className="transition-[scale] duration-700 ease-out-expo group-hover:scale-105"
          />
          <span className="type-caption absolute left-3 top-3 text-muted">
            {project.inspiredBy ? "Paper-inspired" : "Build"}
          </span>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} on GitHub (opens in a new tab)`}
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-md border border-line bg-bg/80 transition-colors hover:border-accent hover:bg-accent hover:text-accent-contrast"
            >
              <GitHubIcon size={17} />
            </a>
          )}
        </div>

        {/* The link's ::after stretches over the whole card. Nothing between it and the
            article may be positioned or transformed, or the overlay shrinks. */}
        <h3 className="type-heavy mt-6 text-3xl leading-[0.92] md:text-4xl">
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav-forward"]}
            data-cursor="view"
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-[var(--focus)]"
          >
            <ViewTransition name={`project-${project.slug}`} share="morph" default="none">
              <span className="inline-block">{project.title}</span>
            </ViewTransition>
          </Link>
        </h3>
        <p className="mt-3 leading-relaxed text-muted">{project.shortDescription}</p>
        {papers.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            Inspired by{" "}
            <span className="font-medium text-fg">{papers.map(paperShortName).join(" and ")}</span>
          </p>
        )}
        <TagList tags={project.tags} className="mt-5" />

        {/* Label in the folder tab */}
        <p
          className="type-caption pointer-events-none absolute bottom-0 right-0 flex items-center justify-end gap-2 pr-5 text-[12px]"
          style={{ width: TAB_WIDTH, height: TAB_DEPTH }}
        >
          <span>Case study</span>
          <span className="text-accent-ink">{number}</span>
        </p>
      </m.article>
    </m.div>
  );
}
