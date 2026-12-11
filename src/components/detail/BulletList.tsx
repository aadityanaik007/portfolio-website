import type { ReactNode } from "react";
import { InlineText } from "../InlineText";

/** "Lead: rest" with a short lead shows the lead in bold. */
const LEAD = /^([^:`]{2,42}):\s([\s\S]+)$/;

export function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const lead = item.match(LEAD);
        return (
          <li key={item} className="flex gap-3 leading-relaxed text-muted">
            <span aria-hidden="true" className="mt-[0.55em] size-2 shrink-0 rotate-45 bg-accent-ink" />
            <span>
              {lead ? (
                <>
                  <strong className="font-semibold text-fg">{lead[1]}:</strong> <InlineText text={lead[2]} />
                </>
              ) : (
                <InlineText text={item} />
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="type-caption mb-3 text-accent-ink">{children}</h3>;
}
