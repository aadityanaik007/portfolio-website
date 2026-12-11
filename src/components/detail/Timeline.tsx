import { InlineText } from "../InlineText";

type TimelineProps = {
  note?: string;
  items: { label: string; text: string }[];
};

/** A small vertical timeline, e.g. how one record evolves as new sources arrive. */
export function Timeline({ note, items }: TimelineProps) {
  return (
    <div className="rounded-2xl border border-line bg-surface-2/40 p-5">
      {note && (
        <p className="type-caption mb-5 inline-flex rounded-md border border-line px-3 py-1.5 text-muted">
          {note}
        </p>
      )}
      <ol className="relative space-y-6 border-l border-line pl-6">
        {items.map((item) => (
          <li key={item.label} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[30px] top-1 size-2.5 rounded-full border-2 border-accent bg-bg"
            />
            <p className="font-display font-semibold text-fg">{item.label}</p>
            <p className="mt-1 leading-relaxed text-muted">
              <InlineText text={item.text} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
