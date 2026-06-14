"use client";

import { createContext, useContext, useState } from "react";
import type { AgentNode } from "@/lib/agents";

type AgentContextValue = {
  agents: AgentNode[];
  setAgents: (agents: AgentNode[]) => void;
  runId: number; // bumped at the start of each run to restart graph motion
  bumpRun: () => void;
};

const AgentContext = createContext<AgentContextValue | null>(null);

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const [agents, setAgents] = useState<AgentNode[]>([]);
  const [runId, setRunId] = useState(0);
  const bumpRun = () => setRunId((r) => r + 1);

  return (
    <AgentContext.Provider value={{ agents, setAgents, runId, bumpRun }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgents() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgents must be used within an AgentProvider");
  return ctx;
}
