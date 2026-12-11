import { site } from "@/data/site";

/** Stacked name lockup: first name in serif capitals over the last name in heavy caps. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex flex-col leading-none ${className}`}>
      <span className="type-serif text-[1.65rem] leading-[0.8]">{site.firstName}</span>
      <span className="type-heavy text-[1.7rem] leading-[0.82]">{site.lastName}</span>
    </span>
  );
}
