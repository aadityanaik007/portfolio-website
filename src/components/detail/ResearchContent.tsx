import type { ResearchInspiration } from "@/data/projects";
import { ArrowUpRightIcon } from "../Icons";

const isLink = (url: string) => /^https?:\/\//.test(url);

/** Content of the "Inspired by Research" card: one block per paper. */
export function ResearchContent({ papers }: { papers: ResearchInspiration[] }) {
  return (
    <div className="divide-y divide-line">
      {papers.map((paper) => (
        <div key={paper.paperTitle} className="py-6 first:pt-0 last:pb-0">
          <h3 className="font-display text-lg font-semibold leading-snug tracking-tight md:text-xl">
            {isLink(paper.paperUrl) ? (
              <a
                href={paper.paperUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-accent/50 decoration-1 underline-offset-4 transition-colors hover:text-accent-ink hover:decoration-accent"
              >
                {paper.paperTitle}
                <ArrowUpRightIcon size={16} className="ml-1 inline-block align-[-2px]" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <>
                {paper.paperTitle}{" "}
                <span className="whitespace-nowrap font-sans text-xs font-normal text-muted">(link coming soon)</span>
              </>
            )}
          </h3>
          <p className="mt-1.5 text-sm text-muted">
            {paper.authors} · {paper.year}
          </p>

          {paper.whyItIntrigued && (
            <>
              <h4 className="type-caption mt-5 text-accent-ink">Why it caught my eye</h4>
              <p className="mt-2 leading-relaxed text-muted">{paper.whyItIntrigued}</p>
            </>
          )}

          {paper.whatIImplemented && (
            <>
              <h4 className="type-caption mt-5 text-accent-ink">What I built from it</h4>
              <p className="mt-2 leading-relaxed text-muted">{paper.whatIImplemented}</p>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
