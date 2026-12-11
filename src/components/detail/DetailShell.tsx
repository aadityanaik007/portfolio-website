import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { Container } from "../Container";
import { Contours } from "../Contours";
import { ArrowLeftIcon } from "../Icons";
import { TagList } from "../TagList";

type DetailShellProps = {
  backHref: string;
  backLabel: string;
  eyebrow?: ReactNode;
  title: string;
  /** Pairs the title with the matching card on the home page so it morphs between pages. */
  titleTransitionName?: string;
  meta?: ReactNode;
  tags?: readonly string[];
  actions?: ReactNode;
  /** Optional navigation under the header, e.g. the project switcher. */
  nav?: ReactNode;
  children: ReactNode;
};

/** Page shell shared by project and experience detail pages. */
export function DetailShell({
  backHref,
  backLabel,
  eyebrow,
  title,
  titleTransitionName,
  meta,
  tags,
  actions,
  nav,
  children,
}: DetailShellProps) {
  const heading = <span className="inline-block">{title}</span>;

  return (
    <article className="pb-24 md:pb-32">
      <header className="relative isolate overflow-hidden pb-14 pt-32 md:pb-20 md:pt-40">
        <Contours variant="a" flip="y" />
        <Container className="max-w-6xl">
          <Link
            href={backHref}
            transitionTypes={["nav-back"]}
            className="type-caption group inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
          >
            <ArrowLeftIcon size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
            {backLabel}
          </Link>

          <div className="mt-10 md:mt-14">
            {eyebrow && <p className="type-caption text-accent-ink">{eyebrow}</p>}
            <h1 className="type-heavy mt-4 text-[3.2rem] leading-[0.86] sm:text-7xl md:text-8xl lg:text-[8.5rem]">
              {titleTransitionName ? (
                <ViewTransition name={titleTransitionName} share="morph" default="none">
                  {heading}
                </ViewTransition>
              ) : (
                heading
              )}
            </h1>
            {meta && <div className="mt-6 text-muted">{meta}</div>}
            {tags && tags.length > 0 && <TagList tags={tags} size="md" className="mt-6" />}
            {actions && <div className="mt-8 flex flex-wrap gap-2">{actions}</div>}
          </div>

          {nav && <div className="mt-12">{nav}</div>}
        </Container>
      </header>

      <Container className="max-w-6xl">{children}</Container>
    </article>
  );
}
