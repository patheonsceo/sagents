import type { SubAgentSpec } from "./simulate";

// Lifecycle of a sub-agent within one orchestration run:
//   spawning  → node appears
//   working   → extracting (shimmer/skeleton on the left)
//   checking  → request travelling to the Trust Layer
//   denied    → Trust Layer blocked it (no doc access)
//   accessing → cleared the wall, reading the doc folder
//   done      → finished with a result
export type AgentPhase =
  | "spawning"
  | "working"
  | "checking"
  | "denied"
  | "accessing"
  | "done";

export type AgentNode = SubAgentSpec & {
  phase: AgentPhase;
};
