import type { ReactNode } from "react";
import { support, type SupportCase, type SupportMetric, type SupportStep } from "@/data/support";
import { Container } from "../Container";
import { ArchitectureDiagram } from "../detail/ArchitectureDiagram";
import { ActivityIcon, ArrowRightIcon, SearchIcon, ShieldIcon, WrenchIcon } from "../Icons";
import { Reveal } from "../Reveal";
import { SectionHeading } from "../SectionHeading";
import { TagList } from "../TagList";

const STEP_ICONS = {
  detect: ActivityIcon,
  triage: SearchIcon,
  resolve: WrenchIcon,
  prevent: ShieldIcon,
} as const;

function BlockTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="type-heavy mb-6 text-3xl leading-none md:mb-8 md:text-4xl">
      {children}
    </h3>
  );
}

/**
 * A headline number on a dark olive tile. Unlike StatTiles, long figures may wrap.
 * A "from" figure sits on its own smaller line, so "4 h to under 45 min" never breaks mid-phrase.
 */
function MetricTile({ metric }: { metric: SupportMetric }) {
  return (
    <div className="tone-olive flex h-full flex-col rounded-2xl bg-bg p-4 text-fg sm:p-5">
      <p className="type-heavy leading-[0.95] text-accent-ink">
        {metric.from && (
          <span className="mb-1.5 block text-base text-fg/65 sm:text-xl">
            {metric.from} <span className="type-serif">to</span>{" "}
          </span>
        )}
        <span className="block text-[1.5rem] text-balance sm:text-[2rem]">{metric.value}</span>
      </p>
      <p className="mt-auto pt-4 text-sm leading-snug text-muted">{metric.caption}</p>
    </div>
  );
}

/** One stage of the loop: a row (icon beside text) when stacked, a column card on desktop. */
function StepCard({ step, index }: { step: SupportStep; index: number }) {
  const Icon = STEP_ICONS[step.icon];
  return (
    <div className="flex h-full gap-4 rounded-2xl border border-line bg-surface p-5 lg:flex-col lg:gap-0">
      <div className="flex shrink-0 items-start justify-between">
        <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-contrast">
          <Icon size={20} />
        </span>
        <span className="type-caption hidden text-muted lg:block">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="lg:mt-6">
        <h4 className="type-heavy text-2xl leading-none">{step.title}</h4>
        <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
      </div>
    </div>
  );
}

/** A case study card. "What I did" (and a diagram, if any) sits behind a native disclosure toggle. */
function CaseCard({ item }: { item: SupportCase }) {
  return (
    <article
      aria-labelledby={`case-${item.id}`}
      className="flex flex-col rounded-2xl border border-line bg-surface p-6 md:p-7"
    >
      <p className="type-caption self-start rounded-full border border-fg/25 px-2.5 py-1 text-fg/80">{item.company}</p>
      <h4 id={`case-${item.id}`} className="type-heavy mt-4 text-3xl leading-[0.92] md:text-4xl">
        {item.title}
      </h4>
      <dl className="mt-5 space-y-4">
        <div>
          <dt className="type-caption text-muted">Problem</dt>
          <dd className="mt-1.5 leading-relaxed text-muted">{item.problem}</dd>
        </div>
        <div>
          <dt className="type-caption text-accent-ink">Result</dt>
          <dd className="mt-1.5 font-medium leading-relaxed text-fg">{item.result}</dd>
        </div>
      </dl>
      <TagList tags={item.tags} className="mt-5" />

      <details className="group mt-5 border-t border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 pt-4 [&::-webkit-details-marker]:hidden">
          <span className="type-caption">
            <span className="group-open:hidden">Read more</span>
            <span className="hidden group-open:inline">Show less</span>
            <span className="sr-only">: what I did</span>
          </span>
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-md bg-accent text-accent-contrast transition-transform duration-300 group-open:rotate-45"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 3v10M3 8h10" />
            </svg>
          </span>
        </summary>
        <div className="pt-5">
          <p className="type-caption text-muted">What I did</p>
          <p className="mt-1.5 leading-relaxed text-muted">{item.actions}</p>
          {item.diagram && (
            <div className="mt-5">
              <ArchitectureDiagram diagram={item.diagram} />
            </div>
          )}
        </div>
      </details>
    </article>
  );
}

/** Home page: production support work, between Work Experience and Education. */
export function ProductionSupport() {
  return (
    <section id="support" aria-labelledby="support-title" className="py-24 md:py-36">
      <Container>
        <SectionHeading
          id="support-title"
          index="03"
          eyebrow={support.label}
          title="Production *support*"
          aside={support.intro}
        />

        <ul aria-label="Results" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {support.metrics.map((metric, index) => (
            <li key={metric.caption}>
              <Reveal delay={index * 0.06} className="h-full">
                <MetricTile metric={metric} />
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="mt-20 md:mt-28">
          <BlockTitle id="support-process">How I work</BlockTitle>
          <ol aria-labelledby="support-process" className="flex flex-col lg:flex-row">
            {support.steps.map((step, index) => (
              <li key={step.title} className="flex flex-col lg:flex-1 lg:flex-row">
                <Reveal delay={index * 0.08} className="flex-1">
                  <StepCard step={step} index={index} />
                </Reveal>
                {index < support.steps.length - 1 && (
                  <span aria-hidden="true" className="grid place-items-center self-center py-1.5 text-accent-ink lg:px-2 lg:py-0">
                    <ArrowRightIcon size={22} className="rotate-90 lg:rotate-0" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20 md:mt-28">
          <BlockTitle id="support-cases">Case studies</BlockTitle>
          <ul aria-labelledby="support-cases" className="grid items-start gap-6 md:grid-cols-2">
            {support.cases.map((item, index) => (
              <li key={item.id}>
                <Reveal delay={(index % 2) * 0.08}>
                  <CaseCard item={item} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-20 md:mt-28">
          <BlockTitle id="support-tools">Tools</BlockTitle>
          <dl aria-labelledby="support-tools" className="divide-y divide-line border-y border-line">
            {support.tools.map((group) => (
              <div key={group.label} className="grid gap-3 py-5 md:grid-cols-[14rem_1fr] md:items-center md:gap-8">
                <dt className="type-caption text-muted">{group.label}</dt>
                <dd>
                  <TagList tags={group.tools} size="md" />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
