import Link from "next/link";
import type { Experience } from "@/data/experience";

type ProjectSwitcherProps = {
  job: Experience;
  /** Slug of the selected project; undefined means the overview. */
  activeSlug?: string;
};

/**
 * Pill buttons for the systems built inside one job. Each pill is a real link
 * (/experience/<job>/<project>), so every view can be deep-linked and shared.
 */
export function ProjectSwitcher({ job, activeSlug }: ProjectSwitcherProps) {
  const tabs = [
    { href: `/experience/${job.slug}`, label: "Overview", active: !activeSlug },
    ...job.projects.map((project) => ({
      href: `/experience/${job.slug}/${project.slug}`,
      label: project.name,
      active: project.slug === activeSlug,
    })),
  ];

  return (
    <nav aria-label={`Systems at ${job.company}`}>
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {tabs.map((tab) => (
          <li key={tab.href} className="shrink-0">
            <Link
              href={tab.href}
              scroll={false}
              aria-current={tab.active ? "page" : undefined}
              className={`inline-flex h-11 items-center rounded-md border px-4 font-display text-[13px] font-extrabold uppercase tracking-tight transition-colors ${
                tab.active
                  ? "border-accent bg-accent text-accent-contrast"
                  : "border-line text-muted hover:border-fg hover:text-fg"
              }`}
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
