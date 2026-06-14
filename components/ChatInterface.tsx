"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentNode, AgentPhase } from "@/lib/agents";
import { buildScenario, jitter, sleep } from "@/lib/simulate";
import { useAgents } from "./AgentContext";
import AgentTaskCard from "./AgentTaskCard";
import ThinkingBlock from "./ThinkingBlock";

type Message = {
  id: number;
  role: "user" | "assistant";
  content?: string; // user text, or generic assistant text
  thinking?: string[];
  isThinking?: boolean;
  thinkingSeconds?: number;
  intro?: string;
  introStreaming?: boolean;
  agents?: AgentNode[];
  summary?: string;
  summaryStreaming?: boolean;
};

const SEED: Message[] = [
  {
    id: 0,
    role: "assistant",
    content:
      "I'm the orchestrator for the Acme Capital data room. Ask me to review the two metrics and I'll spawn sub-agents to extract them — watch the Trust Layer gate their access on the right.",
  },
];

const SUGGESTION = "Review NRR and Gross Margin for Acme Capital";

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(SEED);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("ready");
  const { setAgents, bumpRun } = useAgents();
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const patch = (id: number, fields: Partial<Message>) =>
    setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, ...fields } : msg)));

  const runAgent = async () => {
    const sc = buildScenario();
    const id = nextId.current++;
    const started = Date.now();

    bumpRun();
    setAgents([]);

    setMessages((m) => [
      ...m,
      { id, role: "assistant", thinking: [], isThinking: true },
    ]);

    // ---- 1. Reasoning ----
    setPhase("thinking…");
    await sleep(jitter(300, 200));
    for (let i = 0; i < sc.steps.length; i++) {
      if (!mounted.current) return;
      patch(id, { thinking: sc.steps.slice(0, i + 1) });
      await sleep(jitter(520, 360));
    }
    if (!mounted.current) return;
    patch(id, { isThinking: false, thinkingSeconds: (Date.now() - started) / 1000 });

    // ---- 2. Orchestrator intro ----
    setPhase("orchestrating…");
    patch(id, { intro: "", introStreaming: true });
    await stream((t) => patch(id, { intro: t }), sc.intro);
    if (!mounted.current) return;
    patch(id, { introStreaming: false });

    // ---- 3. Spawn sub-agents ----
    const live: AgentNode[] = [];
    const emit = () => {
      const snap = live.map((a) => ({ ...a }));
      patch(id, { agents: snap });
      setAgents(snap);
    };
    const set = (agentId: string, p: AgentPhase) => {
      const a = live.find((x) => x.id === agentId);
      if (a) a.phase = p;
      emit();
    };

    setPhase("spawning sub-agents…");
    for (const spec of sc.subagents) {
      if (!mounted.current) return;
      live.push({ ...spec, phase: "spawning" });
      emit();
      await sleep(jitter(550, 250));
      live[live.length - 1].phase = "working";
      emit();
      await sleep(jitter(300, 200));
    }

    // ---- 4. Real extraction work (shimmer/skeleton on the left) ----
    setPhase("agents extracting…");
    await sleep(jitter(3800, 1400));

    // ---- 5. Trust Layer access checks (request circles travel on the right) ----
    if (!mounted.current) return;
    setPhase("trust layer check…");
    set("sub-1", "checking");
    set("sub-2", "checking");
    await sleep(jitter(900, 150)); // sub-1's short request reaches the wall

    if (!mounted.current) return;
    set("sub-1", "denied"); // blocked — no clearance
    await sleep(jitter(650, 150)); // sub-2's longer request clears the wall

    if (!mounted.current) return;
    set("sub-2", "accessing"); // reading the doc folder
    await sleep(jitter(1600, 400));

    if (!mounted.current) return;
    set("sub-2", "done");
    await sleep(jitter(500, 200));

    // ---- 6. Summary ----
    if (!mounted.current) return;
    setPhase("summarizing…");
    patch(id, { summary: "", summaryStreaming: true });
    await stream((t) => patch(id, { summary: t }), sc.summary);
    if (!mounted.current) return;
    patch(id, { summaryStreaming: false });

    setBusy(false);
    setPhase("ready");
  };

  // Stream text word-by-word into a setter.
  const stream = async (setter: (s: string) => void, text: string) => {
    const tokens = text.match(/\S+\s*/g) ?? [text];
    let acc = "";
    for (const token of tokens) {
      if (!mounted.current) return;
      acc += token;
      setter(acc);
      await sleep(jitter(22, 38));
    }
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setMessages((m) => [...m, { id: nextId.current++, role: "user", content: trimmed }]);
    setInput("");
    void runAgent();
  };

  return (
    <div className="flex h-full flex-col bg-[#0d0d0f]">
      {/* Header */}
      <header className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
        <span className={`h-2 w-2 rounded-full ${busy ? "animate-pulse bg-amber-400" : "bg-emerald-400"}`} />
        <h1 className="text-sm font-medium tracking-tight text-white/90">Acme Capital · Review</h1>
        <span className="ml-auto text-xs text-white/30">{phase}</span>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-6">
        {messages.map((msg) =>
          msg.role === "user" ? (
            <div key={msg.id} className="flex justify-end">
              <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl bg-white px-4 py-2.5 text-sm leading-relaxed text-black">
                {msg.content}
              </div>
            </div>
          ) : (
            <div key={msg.id} className="flex w-full flex-col items-start gap-2">
              {msg.content && (
                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-white/[0.06] px-4 py-2.5 text-sm leading-relaxed text-white/85">
                  {msg.content}
                </div>
              )}

              {msg.thinking && msg.thinking.length > 0 && (
                <ThinkingBlock steps={msg.thinking} active={!!msg.isThinking} seconds={msg.thinkingSeconds ?? 0} />
              )}

              {(msg.intro || msg.introStreaming) && (
                <div className="max-w-[85%] rounded-2xl bg-white/[0.06] px-4 py-2.5 text-sm leading-relaxed text-white/85">
                  <span className={msg.introStreaming ? "caret whitespace-pre-wrap" : "whitespace-pre-wrap"}>
                    {msg.intro}
                  </span>
                </div>
              )}

              {msg.agents && msg.agents.length > 0 && (
                <div className="w-full max-w-[92%] space-y-2">
                  <div className="text-[11px] font-medium text-white/35">
                    Spawned {msg.agents.length} sub-agents
                  </div>
                  {msg.agents.map((a) => (
                    <AgentTaskCard key={a.id} agent={a} />
                  ))}
                </div>
              )}

              {(msg.summary || msg.summaryStreaming) && (
                <div className="max-w-[88%] rounded-2xl bg-white/[0.06] px-4 py-2.5 text-sm leading-relaxed text-white/85">
                  <span className={msg.summaryStreaming ? "caret whitespace-pre-wrap" : "whitespace-pre-wrap"}>
                    {msg.summary}
                  </span>
                </div>
              )}
            </div>
          ),
        )}

        {/* Suggestion chip before the first run */}
        {!busy && messages.length === 1 && (
          <button
            onClick={() => send(SUGGESTION)}
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-white/70 transition-colors hover:border-white/30 hover:text-white/90"
          >
            {SUGGESTION} →
          </button>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 transition-colors focus-within:border-white/25">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder={busy ? "Orchestrating…" : "Ask for the Acme Capital review…"}
            className="max-h-32 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-white/90 placeholder:text-white/30 focus:outline-none"
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || busy}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-black transition-opacity disabled:opacity-30"
            aria-label="Send message"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
