import type { DiagramDefinition } from "./types";

const ROW = 250; // main path, left to right
const CONFIRM_X = 880;

/**
 * ParkEngage AI support chat agent: how a purchase is confirmed and charged. Backend code
 * builds the quote; the user confirms a fixed card; the charge runs once per quote.
 */
export const parkengageChatbotPaymentDiagram: DiagramDefinition = {
  title: "ParkEngage chatbot confirm-then-charge flow",
  heading: "Only a confirmed, valid quote is ever charged",
  description:
    "The agent collects details, then backend code builds a quote. If the checks fail, the agent explains the reason and offers an alternative. If they pass, the user sees a fixed confirmation card while the graph pauses; cancelling ends with no charge. On confirm, the charge re-checks live and charges once, then the permit is issued; a failed payment is explained with a retry or card update, and an expired quote is refreshed up to twice.",
  width: 1240,
  height: 650,
  footnote:
    "The model never decides what to charge. It passes only a quote ID, and the charge reuses the same purchase API as the web app, keyed by that quote, so a retry can never charge twice.",
  nodes: [
    { id: "collect", label: "Collect details", sublabel: "type, garage, date; role from the session", x: 120, y: ROW, width: 220 },
    {
      id: "quote",
      label: "Get quote",
      sublabel: "backend code: eligibility, existing permit, space, price, card on file",
      x: 380,
      y: ROW,
      width: 240,
    },
    { id: "checks", label: "Checks pass?", x: 630, y: ROW, width: 170, height: 110, kind: "decision" },
    {
      id: "confirm",
      label: "Confirm",
      sublabel: "fixed card built from the quote; the graph pauses for the user's tap",
      x: CONFIRM_X,
      y: ROW,
      width: 200,
      highlight: true,
    },
    { id: "charge", label: "Charge", sublabel: "re-check live, then charge once", x: CONFIRM_X, y: 430, width: 200 },
    { id: "issue", label: "Issue permit", x: CONFIRM_X, y: 580, width: 200 },

    // Branches
    {
      id: "explain",
      label: "Explain reason",
      sublabel: "clear reason and an alternative, such as another garage or date",
      x: 630,
      y: 90,
      width: 260,
      kind: "external",
    },
    { id: "end", label: "End, no charge", x: CONFIRM_X, y: 90, width: 180, kind: "external" },
    {
      id: "failed",
      label: "Payment failed",
      sublabel: "explain, offer a retry or a card update",
      x: 1120,
      y: 430,
      width: 180,
      kind: "external",
    },
  ],
  edges: [
    { from: "collect", to: "quote" },
    { from: "quote", to: "checks" },
    { from: "checks", to: "confirm", label: "yes" },
    { from: "checks", to: "explain", label: "no" },
    { from: "confirm", to: "end", label: "cancel" },
    { from: "confirm", to: "charge", label: "confirmed" },
    { from: "charge", to: "issue" },
    { from: "charge", to: "failed", label: "failed" },
    {
      from: "charge",
      to: "quote",
      fromSide: "left",
      toSide: "bottom",
      dashed: true,
      label: "quote expired (max 2 refreshes)",
    },
  ],
};
