import type { DiagramDefinition } from "./types";

const SERVICES_Y = 720;

/**
 * ParkEngage AI support chat agent: the overall architecture. Code (not the model) routes
 * each user by role; customers pick one option per chat; only the payment service charges.
 */
export const parkengageChatbotArchitectureDiagram: DiagramDefinition = {
  title: "ParkEngage support and purchase agent architecture",
  heading: "Code routes users by role; only the payment service can charge a card",
  description:
    "A user logs in and a role router written in code, with no LLM, sends staff to the client agent, which can only look up policy, and customers to an option menu. The customer's chosen option goes to a supervisor that routes to one of four specialist agents: permit, reservation, event or validation. Refund requests and gate problems skip the agents and go to a human. Three shared services sit underneath: a policy retriever, the business logic APIs and the payment service, which only the customer side can reach.",
  width: 1200,
  height: 800,
  footnote:
    "Agents collect details and explain results; the backend decides eligibility, price and availability. The staff side never reaches payment, and purchases run one at a time after the user confirms.",
  groups: [
    { label: "Client staff side", x: 40, y: 230, width: 330, height: 210 },
    { label: "Customer side", x: 410, y: 230, width: 750, height: 410 },
    { id: "specialists", label: "Specialist agents", x: 440, y: 500, width: 690, height: 120 },
  ],
  nodes: [
    { id: "login", label: "User logs in", x: 600, y: 60, width: 220, kind: "external" },
    { id: "role", label: "Role router", sublabel: "code, no LLM: staff or customer", x: 600, y: 165, width: 260 },

    // Staff side
    {
      id: "clientAgent",
      label: "Client agent",
      sublabel: "read-only policy lookup\nno payment tool",
      x: 205,
      y: 350,
      width: 250,
    },

    // Customer side
    { id: "menu", label: "Option menu", sublabel: "user picks one option per chat", x: 700, y: 310, width: 260 },
    {
      id: "handoff",
      label: "Human handoff",
      sublabel: "refund requests and “Stuck at the gate?” go straight to a Jira ticket or Slack incident",
      x: 1040,
      y: 310,
      width: 220,
      kind: "external",
    },
    { id: "supervisor", label: "Supervisor", sublabel: "routes by the selected option", x: 700, y: 420, width: 260 },
    { id: "permit", label: "Permit", x: 530, y: 575, width: 140 },
    { id: "reservation", label: "Reservation", x: 690, y: 575, width: 140 },
    { id: "event", label: "Event", x: 850, y: 575, width: 140 },
    { id: "validation", label: "Validation", x: 1010, y: 575, width: 140 },

    // Shared services
    {
      id: "policy",
      label: "Policy retriever",
      sublabel: "Chroma · one collection per client\nactive document version only",
      x: 300,
      y: SERVICES_Y,
      width: 280,
      kind: "store",
    },
    {
      id: "business",
      label: "Business logic APIs",
      sublabel: "Postgres: rates, availability,\neligibility, permits, offers",
      x: 640,
      y: SERVICES_Y,
      width: 280,
    },
    {
      id: "payment",
      label: "Payment service",
      sublabel: "card on file, confirm, charge\ncustomer side only",
      x: 980,
      y: SERVICES_Y,
      width: 280,
      highlight: true,
    },
  ],
  edges: [
    { from: "login", to: "role" },
    { from: "role", to: "clientAgent", fromSide: "left", toSide: "top", label: "staff" },
    { from: "role", to: "menu", fromSide: "bottom", toSide: "top", label: "customer" },
    { from: "menu", to: "handoff", label: "skips agents" },
    { from: "menu", to: "supervisor" },
    { from: "supervisor", to: "specialists", label: "selected option" },

    // Staff side reaches only the policy retriever.
    { from: "clientAgent", to: "policy", fromSide: "bottom", toSide: "top" },

    // The specialist agents use all three shared services.
    { from: "specialists", to: "policy", fromSide: "bottom", toSide: "top", fromOffset: -280 },
    { from: "specialists", to: "business", fromSide: "bottom", toSide: "top", fromOffset: -145 },
    { from: "specialists", to: "payment", fromSide: "bottom", toSide: "top", fromOffset: 195 },
  ],
};
