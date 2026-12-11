/**
 * Rich content for extra zigzag sections on detail pages (deep dives).
 * In any text, wrap code in backticks (`like_this`) to show it in monospace.
 * A bullet that starts with a short lead followed by a colon ("Reliability: ...")
 * shows the lead in bold.
 */
export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "subheading"; text: string }
  | { type: "bullets"; items: string[] }
  | {
      type: "table";
      /** Accessible name for the table; also shown above it. */
      caption: string;
      columns: string[];
      rows: string[][];
    }
  | {
      type: "code";
      language: "sql" | "cypher";
      code: string;
      caption?: string;
    }
  | {
      type: "timeline";
      /** Small note shown with the timeline, e.g. "Illustrative values". */
      note?: string;
      items: { label: string; text: string }[];
    }
  /** A numbered vertical stepper, e.g. "How a read becomes a ticket". */
  | { type: "steps"; items: { title: string; text: string }[] };

/** A large impact number, shown as a stat tile. */
export type Stat = {
  /** The number, e.g. "65%" or "78% → 91%". */
  value: string;
  label: string;
};

export type DetailSection = {
  id: string;
  title: string;
  /**
   * Where the section sits among the standard ones on an experience project page:
   * after Tech Stack, after Key Features, or (default) at the end.
   */
  placement?: "afterTech" | "afterFeatures" | "end";
  blocks: ContentBlock[];
  /**
   * Wide cards take more of the row, which suits tables and code.
   * Defaults to true when the section contains a table or code block.
   */
  wide?: boolean;
};
