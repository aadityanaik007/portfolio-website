import { ViewTransition } from "react";
import type { Experience, ExperienceProject, OverviewSection } from "@/data/experience";
import { ButtonLink } from "../ButtonLink";
import { GlobeIcon, MapPinIcon } from "../Icons";
import { Magnetic } from "../Magnetic";
import { TagList } from "../TagList";
import { ArchitectureSlot } from "./ArchitectureSlot";
import { BulletList, SubHeading } from "./BulletList";
import { DetailShell } from "./DetailShell";
import { KafkaBasics } from "./KafkaBasics";
import { ProjectSwitcher } from "./ProjectSwitcher";
import { PullQuote } from "./PullQuote";
import { StatTiles } from "./StatTiles";
import { WorkflowTabs } from "./WorkflowTabs";
import { sectionItems, ZigzagList, type ZigzagItem } from "./ZigzagList";

/** Challenges and/or impact; with only one list, it renders without a subheading. */
function ChallengesAndImpact({ challenges = [], impact = [] }: { challenges?: string[]; impact?: string[] }) {
  if (challenges.length === 0) return <BulletList items={impact} />;
  if (impact.length === 0) return <BulletList items={challenges} />;
  return (
    <div className="space-y-8">
      <div>
        <SubHeading>Challenges</SubHeading>
        <BulletList items={challenges} />
      </div>
      <div>
        <SubHeading>Impact</SubHeading>
        <BulletList items={impact} />
      </div>
    </div>
  );
}

/** The section's title, matching whichever lists are present (or null when there are none). */
function challengesTitle(challenges: string[] = [], impact: string[] = []): string | null {
  if (challenges.length && impact.length) return "Challenges and Impact";
  if (impact.length) return "Impact";
  if (challenges.length) return "Challenges";
  return null;
}

const ALL_OVERVIEW_SECTIONS: OverviewSection[] = ["role", "tech", "contributions", "impact"];

function Overview({ job }: { job: Experience }) {
  const showDiagram = job.showOverviewDiagram ?? true;
  const shown = new Set(job.overviewSections ?? ALL_OVERVIEW_SECTIONS);
  const allSections: (ZigzagItem & { id: OverviewSection })[] = [
    {
      id: "role",
      title: "Role and Summary",
      content: (
        <>
          <p className="text-lg font-medium text-fg">{job.role}</p>
          <p className="mt-3 leading-relaxed text-muted">{job.summary}</p>
        </>
      ),
    },
    { id: "tech", title: "Tech Stack", content: <TagList tags={job.techStack} size="md" /> },
    { id: "contributions", title: "Key Contributions", content: <BulletList items={job.contributions} /> },
    {
      id: "impact",
      title: "Challenges and Impact",
      content: <ChallengesAndImpact challenges={job.challenges} impact={job.impact} />,
    },
  ];
  const sections = allSections.filter((section) => shown.has(section.id));

  return (
    <>
      {showDiagram && (
        <ArchitectureSlot
          diagram={job.architectureDiagram}
          diagrams={job.diagrams}
          label={`${job.company}: main system`}
        />
      )}
      <div className={showDiagram ? "mt-14 md:mt-20" : undefined}>
        <ZigzagList items={sections} />
      </div>
    </>
  );
}

function ProjectView({ project }: { project: ExperienceProject }) {
  const resultsTitle = challengesTitle(project.challenges, project.impact);

  // Standard sections, with data-defined sections slotted in by their placement.
  const sections: ZigzagItem[] = [
    {
      id: "summary",
      title: "Summary",
      content: <p className="leading-relaxed text-muted">{project.summary}</p>,
    },
    { id: "tech", title: "Tech Stack", content: <TagList tags={project.techStack} size="md" /> },
    ...sectionItems(project.sections, "afterTech"),
    ...(project.keyFeatures?.length
      ? [{ id: "features", title: "Key Features", content: <BulletList items={project.keyFeatures} /> }]
      : []),
    ...sectionItems(project.sections, "afterFeatures"),
    ...(resultsTitle
      ? [
          {
            id: "impact",
            title: resultsTitle,
            content: <ChallengesAndImpact challenges={project.challenges} impact={project.impact} />,
          },
        ]
      : []),
    ...sectionItems(project.sections, "end"),
  ];

  return (
    <>
      <ArchitectureSlot diagram={project.architectureDiagram} diagrams={project.diagrams} label={project.name} />
      {project.stats && project.stats.length > 0 && <StatTiles stats={project.stats} />}
      {project.workflows && project.workflows.length > 0 && (
        <WorkflowTabs workflows={project.workflows} label={project.name} heading={project.workflowsTitle} />
      )}
      {project.kafkaBasics && <KafkaBasics />}
      <div className="mt-14 md:mt-20">
        <ZigzagList items={sections} />
      </div>
      {project.pullQuote && <PullQuote text={project.pullQuote} />}
    </>
  );
}

type ExperienceDetailProps = {
  job: Experience;
  /** The selected project; the overview is shown when omitted. */
  project?: ExperienceProject;
};

export function ExperienceDetail({ job, project }: ExperienceDetailProps) {
  return (
    <DetailShell
      backHref="/#experience"
      backLabel="Back to experience"
      eyebrow="Experience"
      title={job.company}
      titleTransitionName={`experience-${job.slug}`}
      meta={
        <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-base md:text-lg">
          <span className="font-medium text-fg">{job.role}</span>
          <span>
            {job.startDate} – {job.endDate}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon size={16} />
            {job.location}
          </span>
        </p>
      }
      actions={
        job.companyUrl ? (
          <Magnetic>
            <ButtonLink href={job.companyUrl} external icon={<GlobeIcon size={16} />}>
              Company website
            </ButtonLink>
          </Magnetic>
        ) : undefined
      }
      nav={<ProjectSwitcher job={job} activeSlug={project?.slug} />}
    >
      {/* Crossfades when switching between the overview and a project */}
      <ViewTransition
        key={project?.slug ?? "overview"}
        name="experience-content"
        share={{ default: "auto", "nav-forward": "none", "nav-back": "none" }}
        enter={{ default: "auto", "nav-forward": "none", "nav-back": "none" }}
        default="none"
      >
        <div>{project ? <ProjectView project={project} /> : <Overview job={job} />}</div>
      </ViewTransition>
    </DetailShell>
  );
}
