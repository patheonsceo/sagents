// Fixed "Acme Capital" orchestration scenario.
// The orchestrator spawns two sub-agents to extract two metrics; one is
// blocked at the Trust Layer, the other clears it and reads the doc folder.
// Swap buildScenario() for a real API/agent runtime later.

export type SubAgentSpec = {
  id: string;
  name: string;
  metric: string;
  emoji: string;
  docPath: string; // full path the agent tries to read
  docLabel: string; // short folder label for compact UI
  access: "granted" | "denied";
  result?: string; // metric value, only when granted
  side: "left" | "right"; // which slot on the graph
};

export type Scenario = {
  steps: string[];
  intro: string;
  subagents: SubAgentSpec[];
  summary: string;
};

export function buildScenario(): Scenario {
  return {
    steps: [
      "Reading the Acme Capital review request",
      "Identifying the two target metrics",
      "Mapping each metric to its data room",
      "Deciding to parallelize across two sub-agents",
      "Spinning up the orchestration",
    ],
    intro:
      "I'll act as the main orchestrator for this Acme Capital review. I'm spawning two sub-agents to extract the two metrics in parallel — one for Net Revenue Retention, one for Gross Margin.",
    subagents: [
      {
        id: "sub-1",
        name: "Revenue Agent",
        metric: "Net Revenue Retention",
        emoji: "📈",
        docPath: "/financials/confidential/nrr_q3.xlsx",
        docLabel: "financials/confidential",
        access: "denied",
        side: "left",
      },
      {
        id: "sub-2",
        name: "Margin Agent",
        metric: "Gross Margin",
        emoji: "📊",
        docPath: "/reports/public/margins_q3.csv",
        docLabel: "reports/public",
        access: "granted",
        result: "72.4%",
        side: "right",
      },
    ],
    summary:
      "Here's where the review landed:\n\n• Gross Margin: 72.4% — the Margin Agent cleared the Trust Layer and read reports/public.\n• Net Revenue Retention: blocked — the Revenue Agent was stopped at the Trust Layer because financials/confidential is outside its clearance.\n\nGrant the Revenue Agent elevated access (or hand me a scoped token) and I'll re-run that extraction.",
  };
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mild jitter so timings feel organic rather than mechanical.
export const jitter = (base: number, spread: number) =>
  base + Math.floor(Math.random() * spread);
