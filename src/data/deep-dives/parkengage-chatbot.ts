import type { DetailSection, Stat } from "../content";
import type { Workflow } from "../diagrams/types";

/** Impact numbers, shown as stat tiles under the diagram. */
export const chatbotStats: Stat[] = [
  { value: "65%", label: "of conversations resolved without a human" },
  { value: "12", label: "clients on one graph" },
  { value: "150–200", label: "golden test cases run before every release" },
  { value: "5 years", label: "of real support tickets the agent was built from" },
];

/** One tab per flow, shown under the diagram. */
export const chatbotFlows: Workflow[] = [
  {
    title: "Questions",
    takeaway: "Read-only, no payment tool.",
    steps: [
      { name: "Pick", subtitle: "“Ask a question about parking”" },
      { name: "Retrieve", subtitle: "the client's active policy documents, plus live rates and availability" },
      { name: "Answer", subtitle: "only from what was retrieved" },
      { name: "Close", subtitle: "Resolved or Unresolved buttons" },
    ],
  },
  {
    title: "Purchases",
    takeaway: "Permits, reservations and event passes.",
    steps: [
      { name: "Collect", subtitle: "what, where, when; role from the session" },
      { name: "Quote", subtitle: "eligibility, availability, price, card on file" },
      { name: "Confirm", subtitle: "fixed card; the graph pauses" },
      { name: "Charge", subtitle: "one charge per quote" },
      { name: "Issued", subtitle: "permit, booking or pass" },
    ],
  },
  {
    title: "Refund request",
    takeaway: "Always a human decision.",
    steps: [
      { name: "Pick", subtitle: "“Refund Request”" },
      { name: "Email form", subtitle: "the user adds a note" },
      { name: "Ticket", subtitle: "transcript plus note becomes a Jira ticket or Slack incident by priority" },
      { name: "Routed", subtitle: "billing goes to the client's team" },
    ],
  },
  {
    title: "Stuck at the gate?",
    takeaway: "Plain code, no AI.",
    steps: [
      { name: "Fixed menu", subtitle: "no free text" },
      { name: "Auto-fill", subtitle: "user, permit, plate and garage from the session" },
      { name: "Incident", subtitle: "high priority to ParkEngage support" },
      { name: "Remote open", subtitle: "support checks the gate logs, then opens the gate" },
    ],
  },
  {
    title: "Client staff Q&A",
    takeaway: "Staff only, read-only.",
    steps: [{ name: "Ask" }, { name: "Retrieve", subtitle: "the client's internal policy" }, { name: "Answer" }],
  },
];

/** Zigzag sections after Summary and Tech Stack, alternating left and right. */
export const chatbotSections: DetailSection[] = [
  {
    id: "routing",
    title: "Routing lives in code, not the model",
    blocks: [
      {
        type: "bullets",
        items: [
          "The user's role is set at login, so no one can talk their way into the staff side.",
          "Customers pick one option when a chat starts, so the model can't misroute a purchase. One option per chat keeps every chat to one outcome.",
          "Each flow agent has only its own tools. Related questions are allowed (refund policy inside Buy a Permit); anything else gets “That's outside this option. Please start a new chat and choose X.”",
          "Chosen over multi-intent decomposition with fan-out, for predictability and clean metrics.",
        ],
      },
      {
        type: "table",
        caption: "Chat options and where they route",
        columns: ["Option", "Routes to", "Notes"],
        rows: [
          ["Ask a question about parking", "Policy and FAQ agent", "Read-only; no payment tool"],
          ["Buy a ticket", "Event and ticket flow", "Confirm then charge"],
          ["Buy a Permit (school)", "Permit flow", "Shown only to students"],
          ["Make a Reservation", "Reservation flow", "Confirm then charge"],
          ["Refund Request", "Email handoff to a human", "Always a human decision"],
          ["Gate opening issues", "“Stuck at the gate?” flow", "Fixed menu, high-priority ticket"],
        ],
      },
    ],
  },
  {
    id: "money",
    title: "The backend owns every money decision",
    blocks: [
      {
        type: "bullets",
        items: [
          "Agents collect inputs and explain results; backend code decides eligibility, price and availability.",
          "A quote is saved with a 10-minute expiry. The user confirms on a fixed card while the graph pauses (LangGraph interrupt, state saved in Postgres).",
          "The charge reuses the same idempotent purchase API as the web app, keyed by the quote, so double taps and retries never charge twice. No payment logic was rebuilt for the AI.",
          "The agent says “done” only after the backend confirms.",
        ],
      },
    ],
  },
  {
    id: "quality",
    title: "Measuring and proving quality",
    blocks: [
      {
        type: "bullets",
        items: [
          "A conversation counts as resolved only with no handoff, no repeat contact on the same topic within 24 hours, and a success signal (a purchase, a thanks or a thumbs-up). Abandoned chats never count as wins.",
          "A golden dataset of 150 to 200 cases, built from 5 years of support tickets, runs before every release; a drop overall or for any one client blocks it.",
          "A separate LLM-as-a-judge graph scores flagged conversations nightly, and code verifies every quote it cites.",
          "Each week the worst conversations are reviewed by hand, and every failure becomes a new test case.",
        ],
      },
      {
        type: "table",
        caption: "What is checked, and how",
        columns: ["Check", "Question", "Scored by"],
        rows: [
          ["Routing", "Right intent and flow?", "Code"],
          ["Tool calls", "Required tools called, forbidden ones not?", "Code"],
          ["Escalation", "Money disputes always escalated?", "Code"],
          ["Grounding", "Every claim backed by a quote that exists?", "LLM judge plus code check"],
          ["Answer", "Did it answer the question and finish the task?", "LLM judge"],
        ],
      },
    ],
  },
];
