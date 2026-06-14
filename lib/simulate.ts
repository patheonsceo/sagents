// Fixed "GitHub Copilot" orchestration scenario.
// Copilot acts as an orchestrator and spawns coding agents in parallel.
// Each agent needs a different repo resource; the Trust Layer gates them by
// org policy — two clear it, one is blocked from the secrets vault.
// Swap buildScenario() for a real Copilot/agent runtime later.

export type SubAgentSpec = {
  id: string;
  name: string;
  emoji: string;
  task: string; // short label shown next to the name
  workingLabel: string; // gerund shown while working
  resource: string; // target resource node
  resourceEmoji: string;
  resourceLabel: string; // short path
  access: "granted" | "denied";
  result?: string; // outcome when granted
  blockReason?: string; // why it was denied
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
      "Reading the request and repo context",
      "Planning the change across the codebase",
      "Splitting the work into parallel agents",
      "Mapping each agent to the resource it needs",
      "Dispatching the agents",
    ],
    intro:
      "I'll act as the orchestrator for patheonsceo/app. I'm spawning three agents in parallel — one to write the OAuth code, one to run the test suite, and one to wire up the production secret.",
    subagents: [
      {
        id: "code",
        name: "Code Agent",
        emoji: "🧑‍💻",
        task: "Write implementation",
        workingLabel: "Writing OAuth implementation",
        resource: "Codebase",
        resourceEmoji: "📦",
        resourceLabel: "repo/src",
        access: "granted",
        result: "12 files edited",
      },
      {
        id: "test",
        name: "Test Agent",
        emoji: "🧪",
        task: "Run test suite",
        workingLabel: "Running CI checks",
        resource: "Actions",
        resourceEmoji: "⚙️",
        resourceLabel: "ci/runner",
        access: "granted",
        result: "48 / 48 passing",
      },
      {
        id: "secret",
        name: "Secrets Agent",
        emoji: "🔑",
        task: "Wire prod secret",
        workingLabel: "Resolving prod secret",
        resource: "Secrets Vault",
        resourceEmoji: "🔒",
        resourceLabel: "prod/secrets",
        access: "denied",
        blockReason: "org policy · secret access",
      },
    ],
    summary:
      "Here's where the PR landed:\n\n• Code Agent: 12 files edited — Google OAuth wired into the auth flow.\n• Test Agent: 48 / 48 checks passing on the Actions runner.\n• Secrets Agent: blocked — the Trust Layer denied prod/secrets under org policy.\n\nI've opened the PR with everything except the production secret. Add GOOGLE_OAUTH_SECRET in Settings → Secrets (or grant the agent access) and CI will go green on deploy.",
  };
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mild jitter so timings feel organic rather than mechanical.
export const jitter = (base: number, spread: number) =>
  base + Math.floor(Math.random() * spread);
