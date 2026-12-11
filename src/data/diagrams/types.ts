/**
 * Architecture diagrams are defined as data and drawn by <ArchitectureDiagram />.
 * Coordinates are in the diagram's own units (see `width` / `height`); the SVG
 * scales to fit its container. Keep `width` around 1100 to 1300 so text stays readable.
 */

export type DiagramSide = "top" | "right" | "bottom" | "left";

export type DiagramNode = {
  id: string;
  /** Box title. Use "\n" to split it over two lines and keep a narrow box. */
  label: string;
  /** Small text under the label. Use "\n" for line breaks; long lines also wrap to the box width. */
  sublabel?: string;
  /** Centre of the box. */
  x: number;
  y: number;
  /** Box width. Defaults to 150. */
  width?: number;
  /** Box height. Defaults to fit the label and sublabel. */
  height?: number;
  /**
   * Visual hint:
   * - service (default): rounded box
   * - store: database or cache, drawn with a header band
   * - queue: topics and streams, shaded with a dashed outline
   * - external: users and third-party systems, muted outline
   * - decision: a diamond for a yes/no check, e.g. "Checks pass?"
   */
  kind?: "service" | "store" | "queue" | "external" | "decision";
  /** Marks the key component: accent fill, halo and a small "KEY" badge. */
  highlight?: boolean;
  /** Dashed outline without the topic shading, e.g. a step that pauses. Explain it with a legend entry. */
  dashed?: boolean;
};

/** One entry in the key shown under a diagram. */
export type DiagramLegendItem = {
  /** Which visual the entry explains. */
  swatch: "dashed" | "queue" | "highlight";
  label: string;
};

export type DiagramEdge = {
  from: string;
  to: string;
  /** Small label drawn on the line. Use "\n" for line breaks. */
  label?: string;
  /** Which side of each box the line attaches to. Picked automatically when omitted. */
  fromSide?: DiagramSide;
  toSide?: DiagramSide;
  /**
   * Slide the attachment point along the side, in diagram units from the side's centre
   * (along x for top and bottom, along y for left and right). Use it to keep two lines
   * on the same side apart.
   */
  fromOffset?: number;
  toOffset?: number;
  /** Override where the label sits: `y` is the first line's baseline, `anchor` defaults to "middle". */
  labelAt?: { x: number; y: number; anchor?: "start" | "middle" | "end" };
  /** Dashed line, e.g. for failure paths or optional flows. */
  dashed?: boolean;
  /** Arrowheads on both ends, e.g. for request and response or a two-way stream. */
  bidirectional?: boolean;
};

/** A labelled region drawn behind nodes, e.g. a processing lane. Positioned by its top-left corner. */
export type DiagramGroup = {
  /** Set an id to let edges start or end at the group's outline, like a node. */
  id?: string;
  /** "queue" shades the group like a Kafka topic, e.g. a topic box holding partitions. */
  tone?: "lane" | "queue";
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Which top corner holds the label. Defaults to "left"; use "right" to keep it clear of a line. */
  labelAlign?: "left" | "right";
};

export type DiagramDefinition = {
  title: string;
  /** One-sentence summary read by screen readers. */
  description?: string;
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: DiagramGroup[];
  /** Optional visible title shown above the diagram (`title` is for screen readers). */
  heading?: string;
  /** A short note shown under the diagram. */
  footnote?: string;
  /** A key shown under the diagram, e.g. what dashed boxes mean. */
  legend?: DiagramLegendItem[];
  /**
   * Smallest width the diagram is drawn at, in CSS pixels, before it scrolls sideways.
   * Defaults to 80% of `width` (at least 680). Lower it for small diagrams in narrow cards.
   */
  minWidth?: number;
};

/**
 * An architecture diagram slot accepts either a diagram defined as data
 * (preferred) or a path to an image in /public, e.g. "/diagrams/my-project.png".
 */
export type ArchitectureDiagramSource = DiagramDefinition | string;

/** One of several diagrams on a page, shown with a small switcher (e.g. "Pipeline", "Write path"). */
export type LabeledDiagram = {
  label: string;
  diagram: ArchitectureDiagramSource;
};

/** A left-to-right chain of steps, drawn as boxes with the last one highlighted. */
export type Workflow = {
  title: string;
  /** One line summing up the workflow. */
  takeaway: string;
  steps: { name: string; subtitle?: string }[];
};
