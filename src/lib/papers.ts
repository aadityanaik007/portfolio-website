import type { Project, ResearchInspiration } from "@/data/projects";

/** The papers behind a project, as a list (empty when it has none). */
export function papersOf(project: Project): ResearchInspiration[] {
  if (!project.inspiredBy) return [];
  return Array.isArray(project.inspiredBy) ? project.inspiredBy : [project.inspiredBy];
}

/** A paper's short name, e.g. "CodeReviewer": its `shortName`, or the title before the colon. */
export function paperShortName(paper: ResearchInspiration): string {
  return paper.shortName ?? paper.paperTitle.split(":")[0].trim();
}
