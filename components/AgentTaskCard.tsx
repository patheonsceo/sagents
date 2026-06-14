"use client";

import type { AgentNode } from "@/lib/agents";

function LoadingDots() {
  return (
    <span className="inline-flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1 w-1 rounded-full bg-current"
          style={{ animation: `blinkdot 1.2s infinite`, animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

const ACCENT: Record<AgentNode["phase"], string> = {
  spawning: "border-white/10",
  working: "border-white/10",
  checking: "border-amber-400/25",
  denied: "border-red-500/40",
  accessing: "border-sky-400/30",
  done: "border-emerald-400/30",
};

function StatusIcon({ phase }: { phase: AgentNode["phase"] }) {
  if (phase === "done")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-emerald-400">
        <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (phase === "denied")
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="text-red-400">
        <circle cx="12" cy="12" r="9" />
        <path d="M5.6 5.6l12.8 12.8" strokeLinecap="round" />
      </svg>
    );
  if (phase === "accessing")
    return <span className="h-3.5 w-3.5 animate-spin rounded-full border border-sky-400/40 border-t-sky-400" />;
  if (phase === "checking")
    return <span className="h-3.5 w-3.5 animate-spin rounded-full border border-amber-400/40 border-t-amber-400" />;
  return <span className="h-3.5 w-3.5 animate-spin rounded-full border border-white/20 border-t-white/70" />;
}

function Subline({ agent }: { agent: AgentNode }) {
  switch (agent.phase) {
    case "spawning":
      return (
        <span className="flex items-center gap-1.5 text-white/40">
          Initializing <LoadingDots />
        </span>
      );
    case "working":
      return (
        <span className="flex items-center gap-1.5 text-white/45">
          {agent.workingLabel} <LoadingDots />
        </span>
      );
    case "checking":
      return (
        <span className="flex items-center gap-1.5 text-amber-300/70">
          Requesting access · <span className="font-mono">{agent.resourceLabel}</span> <LoadingDots />
        </span>
      );
    case "denied":
      return (
        <span className="text-red-400/90">
          Blocked by Trust Layer · <span className="font-mono">{agent.blockReason ?? agent.resourceLabel}</span>
        </span>
      );
    case "accessing":
      return (
        <span className="flex items-center gap-1.5 text-sky-300/80">
          Accessing {agent.resource} <LoadingDots />
        </span>
      );
    case "done":
      return (
        <span className="font-mono text-emerald-300/90">
          <span className="font-semibold text-emerald-300">{agent.result}</span>
          <span className="text-emerald-300/50"> · {agent.resourceLabel}</span>
        </span>
      );
  }
}

export default function AgentTaskCard({ agent }: { agent: AgentNode }) {
  const loading = agent.phase === "spawning" || agent.phase === "working";

  return (
    <div
      className={`w-full overflow-hidden rounded-xl border bg-white/[0.03] ${ACCENT[agent.phase]}`}
      style={{ animation: "fadeIn 0.35s ease both" }}
    >
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-base">
          {agent.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white/80">{agent.name}</span>
            <span className="truncate text-[11px] text-white/30">{agent.task}</span>
          </div>
          <div className="mt-0.5 truncate text-[11px]">
            <Subline agent={agent} />
          </div>
        </div>
        <span className="ml-auto flex h-4 w-4 shrink-0 items-center justify-center">
          <StatusIcon phase={agent.phase} />
        </span>
      </div>

      {/* Shimmering skeleton bars while the agent is doing work */}
      {loading && (
        <div className="space-y-1.5 px-3 pb-3">
          <div className="shimmer h-2 w-full rounded-full bg-white/[0.05]" />
          <div className="shimmer h-2 w-2/3 rounded-full bg-white/[0.05]" />
        </div>
      )}
    </div>
  );
}
