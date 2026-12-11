import type { ReactNode } from "react";
import type { DetailSection } from "@/data/content";
import { ContentBlocks, needsWideCard } from "./ContentBlocks";
import { ZigzagSection } from "./ZigzagSection";

export type ZigzagItem = {
  id: string;
  title: string;
  content: ReactNode;
  /** Wider card, for tables and code. */
  wide?: boolean;
};

/**
 * Converts data-defined deep-dive sections into zigzag items. Pass a placement to take only
 * the sections meant for that spot (sections without one count as "end").
 */
export function sectionItems(sections: DetailSection[] = [], placement?: DetailSection["placement"]): ZigzagItem[] {
  const chosen = placement ? sections.filter((section) => (section.placement ?? "end") === placement) : sections;
  return chosen.map((section) => ({
    id: section.id,
    title: section.title,
    wide: section.wide ?? needsWideCard(section.blocks),
    content: <ContentBlocks blocks={section.blocks} />,
  }));
}

/**
 * Lays out sections in alternating columns, starting on the left.
 * Leave an item out (or filter it) and the rest re-alternate automatically.
 */
export function ZigzagList({ items }: { items: ZigzagItem[] }) {
  return (
    <div className="space-y-6 md:space-y-10">
      {items.map((item, index) => (
        <ZigzagSection
          key={item.id}
          side={index % 2 === 0 ? "left" : "right"}
          index={index + 1}
          title={item.title}
          wide={item.wide}
        >
          {item.content}
        </ZigzagSection>
      ))}
    </div>
  );
}
