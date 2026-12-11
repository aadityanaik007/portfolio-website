import type { Project } from "@/data/projects";
import { papersOf } from "@/lib/papers";
import { ButtonLink } from "../ButtonLink";
import { ArrowUpRightIcon, GitHubIcon } from "../Icons";
import { Magnetic } from "../Magnetic";
import { TagList } from "../TagList";
import { ArchitectureSlot } from "./ArchitectureSlot";
import { BulletList, SubHeading } from "./BulletList";
import { DetailShell } from "./DetailShell";
import { ResearchContent } from "./ResearchContent";
import { WorkflowTabs } from "./WorkflowTabs";
import { sectionItems, ZigzagList, type ZigzagItem } from "./ZigzagList";

export function ProjectDetail({ project }: { project: Project }) {
  const papers = papersOf(project);
  const hasLearnings = Boolean(project.learnings?.length);
  const hasDiagram = Boolean(project.architectureDiagram || project.diagrams?.length);

  const sections: ZigzagItem[] = [
    {
      id: "summary",
      title: "Description and Summary",
      content: (
        <>
          <p className="text-lg leading-relaxed text-fg">{project.shortDescription}</p>
          <p className="mt-4 leading-relaxed text-muted">{project.summary}</p>
        </>
      ),
    },
    ...(papers.length > 0
      ? [{ id: "research", title: "Inspired by Research", content: <ResearchContent papers={papers} /> }]
      : []),
    {
      id: "tech",
      title: "Tech Stack",
      content: <TagList tags={project.techStack} size="md" />,
    },
    {
      id: "features",
      title: "Key Features",
      content: <BulletList items={project.keyFeatures} />,
    },
    {
      id: "challenges",
      title: hasLearnings ? "Challenges and Learnings" : "Challenges",
      content: (
        <div className="space-y-8">
          <div>
            {hasLearnings && <SubHeading>Challenges</SubHeading>}
            <BulletList items={project.challenges} />
          </div>
          {hasLearnings && (
            <div>
              <SubHeading>Learnings</SubHeading>
              <BulletList items={project.learnings ?? []} />
            </div>
          )}
        </div>
      ),
    },
    // Measured results only: left out when the project has none.
    ...(project.impact?.length
      ? [{ id: "impact", title: "Impact", content: <BulletList items={project.impact} /> }]
      : []),
    ...sectionItems(project.sections),
  ];

  return (
    <DetailShell
      backHref="/#projects"
      backLabel="Back to projects"
      eyebrow="Project"
      title={project.title}
      titleTransitionName={`project-${project.slug}`}
      tags={project.tags}
      actions={
        project.githubUrl || project.liveUrl ? (
          <>
            {project.githubUrl && (
              <Magnetic>
                <ButtonLink href={project.githubUrl} external variant="primary" icon={<GitHubIcon size={16} />}>
                  View on GitHub
                </ButtonLink>
              </Magnetic>
            )}
            {project.liveUrl && (
              <Magnetic>
                <ButtonLink href={project.liveUrl} external icon={<ArrowUpRightIcon size={16} />}>
                  Live demo
                </ButtonLink>
              </Magnetic>
            )}
          </>
        ) : undefined
      }
    >
      {/* No "coming soon" box: the Architecture row only appears once there's a diagram. */}
      {hasDiagram && (
        <ArchitectureSlot diagram={project.architectureDiagram} diagrams={project.diagrams} label={project.title} />
      )}
      {project.workflows && project.workflows.length > 0 && (
        <WorkflowTabs workflows={project.workflows} label={project.title} />
      )}
      <div className={hasDiagram ? "mt-14 md:mt-20" : undefined}>
        <ZigzagList items={sections} />
      </div>
    </DetailShell>
  );
}
