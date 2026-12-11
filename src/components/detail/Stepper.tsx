import { InlineText } from "../InlineText";

/** A numbered vertical stepper; steps are joined by a line. */
export function Stepper({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="relative">
      {items.map((item, index) => (
        <li key={item.title} className="relative flex gap-4 pb-7 last:pb-0">
          {index < items.length - 1 && (
            <span aria-hidden="true" className="absolute bottom-0 left-[17px] top-10 w-px bg-line" />
          )}
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-accent font-display text-sm font-extrabold text-accent-contrast">
            {index + 1}
          </span>
          <div className="pt-1.5">
            <h3 className="type-heavy text-xl leading-none">
              <InlineText text={item.title} />
            </h3>
            <p className="mt-2 leading-relaxed text-muted">
              <InlineText text={item.text} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
