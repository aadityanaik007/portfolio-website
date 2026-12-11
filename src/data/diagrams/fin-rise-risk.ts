import type { DiagramDefinition } from "./types";

/**
 * Fin Rise DMCC, Risk Management System.
 * Orders flow along the top row; Redis is the shared state in the middle; the risk engine
 * underneath watches P&L and limits and can pull the kill switch.
 */
export const finRiseRiskDiagram: DiagramDefinition = {
  title: "Fin Rise real-time risk management system",
  description:
    "Orders from the spread engine pass through the pre-trade checker, which reads all its inputs from Redis in one round trip before sending passing orders to the exchange adapters. A separate risk engine keeps P&L and freeze flags current in Redis, logs breaches, alerts the risk manager and can trigger the kill switch.",
  width: 1240,
  height: 650,
  nodes: [
    // Row 1: the order path
    { id: "portal", label: "Trader portal", sublabel: "browser", x: 140, y: 100, width: 170, kind: "external" },
    {
      id: "spread",
      label: "Spread engine",
      sublabel: "C++\nwatches spreads, fires orders",
      x: 440,
      y: 100,
      width: 232,
    },
    {
      id: "checker",
      label: "Pre-trade checker",
      sublabel: "gRPC risk gateway\nstable + canary",
      x: 800,
      y: 100,
      width: 220,
      highlight: true,
    },
    {
      id: "prometheus",
      label: "Prometheus",
      sublabel: "Grafana · Alertmanager\nscrapes /metrics",
      x: 1110,
      y: 100,
      width: 220,
      kind: "external",
    },

    // Row 2: markets and shared state
    { id: "exchanges", label: "Exchanges", sublabel: "5 exchanges", x: 140, y: 330, width: 160, kind: "external" },
    {
      id: "adapters",
      label: "Exchange adapters",
      sublabel: "async Python\none per exchange · 5",
      x: 440,
      y: 330,
      width: 190,
    },
    {
      id: "redis",
      label: "Redis",
      sublabel: "latest prices · P&L\nfreeze flags · canary list",
      x: 800,
      y: 330,
      width: 220,
      kind: "store",
    },

    // Row 3: risk
    { id: "audit", label: "Audit DB", sublabel: "breach log", x: 140, y: 560, width: 160, kind: "store" },
    {
      id: "risk",
      label: "Risk engine",
      sublabel: "asyncio\nP&L · limits · kill switch",
      x: 800,
      y: 560,
      width: 220,
    },
    { id: "manager", label: "Risk manager", sublabel: "on-call", x: 1110, y: 560, width: 190, kind: "external" },
  ],
  edges: [
    // 1. Trader portal and spread engine
    { from: "portal", to: "spread", label: "WebSocket", bidirectional: true },
    // 2. Orders to the checker; rejections come back with a reason
    { from: "spread", to: "checker", label: "gRPC order\nreject + reason", bidirectional: true },
    // 3. One round trip for every input the check needs
    {
      from: "redis",
      to: "checker",
      fromSide: "top",
      toSide: "bottom",
      fromOffset: 50,
      toOffset: 50,
      label: "all inputs, 1 round trip\npipeline or Lua · < 1 ms",
    },
    // 4. Passing orders go out
    {
      from: "checker",
      to: "adapters",
      fromSide: "bottom",
      toSide: "top",
      fromOffset: -50,
      label: "pass: send order",
    },
    // 5. Orders out; prices and fills in
    { from: "adapters", to: "exchanges", label: "WS: orders out\nprices + fills in", bidirectional: true },
    // 6. Latest price per key, overwritten in place
    {
      from: "adapters",
      to: "redis",
      label: "latest price per key\nprice:binance:BTCUSDT\n+ exchange timestamp",
    },
    // 7. Risk engine reads prices, writes P&L and freeze flags
    {
      from: "risk",
      to: "redis",
      label: "reads prices\nwrites P&L (trader:42)\n+ freeze flags",
      bidirectional: true,
    },
    // 8. Kill switch
    {
      from: "risk",
      to: "adapters",
      fromSide: "left",
      fromOffset: -18,
      toSide: "bottom",
      label: "kill switch: cancel / close",
    },
    // 9. Breaches
    {
      from: "risk",
      to: "audit",
      fromSide: "left",
      fromOffset: 18,
      toSide: "right",
      toOffset: 18,
      label: "breaches",
      labelAt: { x: 330, y: 568 },
    },
    // 10. Alerts
    { from: "risk", to: "manager", label: "alerts" },
    // 11. Paging
    { from: "prometheus", to: "manager", label: "pages on-call" },
  ],
};
