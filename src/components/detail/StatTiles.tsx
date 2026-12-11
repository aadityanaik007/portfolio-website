import type { Stat } from "@/data/content";
import { Reveal } from "../Reveal";

/** Large impact numbers on dark olive tiles. */
export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <section aria-label="Impact" className="mt-10">
      <ul className={`grid gap-3 sm:grid-cols-2 ${stats.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-5"}`}>
        {stats.map((stat, index) => (
          <li key={stat.label}>
            <Reveal delay={index * 0.06} className="h-full">
              <div className="tone-olive flex h-full flex-col rounded-2xl bg-bg p-5 text-fg">
                <p
                  className={`type-heavy whitespace-nowrap leading-none text-accent-ink ${
                    stat.value.length > 6 ? "text-[1.9rem]" : "text-[2.6rem]"
                  }`}
                >
                  {stat.value}
                </p>
                <p className="mt-3 text-sm leading-snug text-muted">{stat.label}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
