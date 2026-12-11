import type { ContentBlock } from "@/data/content";
import { InlineText } from "../InlineText";
import { BulletList, SubHeading } from "./BulletList";
import { CodeBlock } from "./CodeBlock";
import { DataTable } from "./DataTable";
import { Stepper } from "./Stepper";
import { Timeline } from "./Timeline";

/** Renders the rich content of a deep-dive section. */
export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={index} className="leading-relaxed text-muted">
                <InlineText text={block.text} />
              </p>
            );
          case "subheading":
            return (
              <div key={index} className="pt-2">
                <SubHeading>{block.text}</SubHeading>
              </div>
            );
          case "bullets":
            return <BulletList key={index} items={block.items} />;
          case "table":
            return <DataTable key={index} caption={block.caption} columns={block.columns} rows={block.rows} />;
          case "code":
            return <CodeBlock key={index} code={block.code} language={block.language} caption={block.caption} />;
          case "timeline":
            return <Timeline key={index} note={block.note} items={block.items} />;
          case "steps":
            return <Stepper key={index} items={block.items} />;
        }
      })}
    </div>
  );
}

/** True when a section holds a table or code, which read better in a wide card. */
export function needsWideCard(blocks: ContentBlock[]) {
  return blocks.some((block) => block.type === "table" || block.type === "code");
}
