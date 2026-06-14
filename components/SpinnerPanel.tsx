"use client";

import { useAgents } from "./AgentContext";
import OrchestratorGraph from "./OrchestratorGraph";

export default function SpinnerPanel() {
  const { agents, runId } = useAgents();

  const active = agents.some(
    (a) => a.phase === "spawning" || a.phase === "working" || a.phase === "checking" || a.phase === "accessing",
  );
  const denied = agents.filter((a) => a.phase === "denied").length;
  const cleared = agents.filter((a) => a.phase === "done").length;
  const settled = agents.length > 0 && !active;

  const status = active
    ? "orchestrating…"
    : settled
      ? `${cleared} cleared · ${denied} blocked`
      : "idle";

  const dotClass = active
    ? "animate-pulse bg-amber-400"
    : settled
      ? "bg-emerald-400"
      : "bg-white/30";

  return (
    <div className="flex h-full flex-col bg-[#0a0a0b]">
      {/* Header */}
      <header className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
        <h2 className="text-sm font-medium tracking-tight text-white/90">Orchestration</h2>
        <span className="ml-auto text-xs text-white/30">{status}</span>
      </header>

      {/* Idle spinner until a run starts, then the live orchestration graph */}
      {agents.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-white/80" />
          <p className="text-sm text-white/40">Waiting for a task…</p>
        </div>
      ) : (
        <OrchestratorGraph agents={agents} runId={runId} />
      )}
    </div>
  );
}
