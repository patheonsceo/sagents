"use client";

import type { AgentNode, AgentPhase } from "@/lib/agents";

// Fixed graph coordinate space; the SVG scales to fit the panel.
const VB = { w: 360, h: 480 };
const ORCH = { x: 180, y: 60 };
const SUB = {
  left: { x: 96, y: 184 },
  right: { x: 264, y: 184 },
};
const TRUST_Y = 301;
const DOC = { x: 180, y: 424 };

const COLOR: Record<AgentPhase, string> = {
  spawning: "#38bdf8",
  working: "#38bdf8",
  checking: "#fbbf24",
  denied: "#f87171",
  accessing: "#34d399",
  done: "#34d399",
};

function Stream({ path, dur, color }: { path: string; dur: number; color: string }) {
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i}>
          <circle r={6} fill={color} opacity={0.18}>
            <animateMotion path={path} dur={`${dur}s`} begin={`${(i * dur) / 2}s`} repeatCount="indefinite" />
          </circle>
          <circle r={3} fill={color}>
            <animateMotion path={path} dur={`${dur}s`} begin={`${(i * dur) / 2}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0.4" dur={`${dur}s`} begin={`${(i * dur) / 2}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}
    </>
  );
}

function Node({
  x,
  y,
  r,
  color,
  emoji,
  pulse,
}: {
  x: number;
  y: number;
  r: number;
  color: string;
  emoji: string;
  pulse?: boolean;
}) {
  return (
    <g>
      {pulse && (
        <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={1.2} opacity={0.5}>
          <animate attributeName="r" values={`${r};${r + 9}`} dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0" dur="1.6s" repeatCount="indefinite" />
        </circle>
      )}
      <circle cx={x} cy={y} r={r} fill="#141416" stroke={color} strokeWidth={1.5} />
      <text x={x} y={y} fontSize={r > 24 ? 20 : 17} textAnchor="middle" dominantBaseline="central">
        {emoji}
      </text>
    </g>
  );
}

export default function OrchestratorGraph({
  agents,
  runId,
}: {
  agents: AgentNode[];
  runId: number;
}) {
  const sub1 = agents.find((a) => a.side === "left") ?? agents[0];
  const sub2 = agents.find((a) => a.side === "right") ?? agents[1];

  const orchActive = agents.some(
    (a) => a.phase !== "done" && a.phase !== "denied",
  );

  const sub1Color = sub1 ? COLOR[sub1.phase] : "#444";
  const sub2Color = sub2 ? COLOR[sub2.phase] : "#444";

  const docActive = sub2?.phase === "accessing" || sub2?.phase === "done";

  return (
    <div className="flex flex-1 items-center justify-center overflow-hidden p-8">
      <svg
        viewBox={`0 0 ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        style={{ maxHeight: 520, maxWidth: 380 }}
      >
        {/* ---- guide routes (faint) ---- */}
        <g stroke="rgba(255,255,255,0.05)" strokeWidth={1.25} fill="none">
          <path d={`M${SUB.left.x},${SUB.left.y + 22} L${SUB.left.x},${TRUST_Y}`} />
          <path
            d={`M${SUB.right.x},${SUB.right.y + 22} L${SUB.right.x},${TRUST_Y} L${DOC.x},${DOC.y - 26}`}
          />
        </g>

        {/* ---- orchestrator → sub-agent dotted, marching lines ---- */}
        {agents.length > 0 && (
          <g
            stroke="rgba(255,255,255,0.35)"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeDasharray="1 6"
            fill="none"
            style={{ animation: "fadeIn 0.5s ease both" }}
          >
            <line className="march" x1={ORCH.x} y1={ORCH.y + 26} x2={SUB.left.x} y2={SUB.left.y - 22} />
            <line className="march" x1={ORCH.x} y1={ORCH.y + 26} x2={SUB.right.x} y2={SUB.right.y - 22} />
          </g>
        )}

        {/* ---- trust layer wall ---- */}
        {agents.length > 0 && (
          <g style={{ animation: "fadeIn 0.6s ease both" }}>
            <rect
              x={28}
              y={TRUST_Y - 9}
              width={304}
              height={18}
              rx={4}
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(255,255,255,0.15)"
            />
            {/* scanning glow */}
            <rect
              x={28}
              y={TRUST_Y - 9}
              width={304}
              height={18}
              rx={4}
              fill="url(#scan)"
              style={{ animation: "trustScan 2.4s ease-in-out infinite" }}
            />
            {/* segment under sub1 */}
            {sub1 && (sub1.phase === "checking" || sub1.phase === "denied") && (
              <rect
                x={SUB.left.x - 26}
                y={TRUST_Y - 9}
                width={52}
                height={18}
                rx={4}
                fill={sub1.phase === "denied" ? "rgba(248,113,113,0.18)" : "rgba(251,191,36,0.16)"}
                stroke={sub1.phase === "denied" ? "rgba(248,113,113,0.5)" : "rgba(251,191,36,0.4)"}
              />
            )}
            {/* segment under sub2 */}
            {sub2 && (sub2.phase === "checking" || docActive) && (
              <rect
                x={SUB.right.x - 26}
                y={TRUST_Y - 9}
                width={52}
                height={18}
                rx={4}
                fill={docActive ? "rgba(52,211,153,0.16)" : "rgba(251,191,36,0.16)"}
                stroke={docActive ? "rgba(52,211,153,0.5)" : "rgba(251,191,36,0.4)"}
              />
            )}
            <text
              x={VB.w / 2}
              y={TRUST_Y + 1}
              fontSize={8}
              letterSpacing={3}
              textAnchor="middle"
              dominantBaseline="central"
              fill="rgba(255,255,255,0.45)"
            >
              TRUST LAYER
            </text>
          </g>
        )}

        {/* ---- request streams ---- */}
        {sub1 && sub1.phase === "checking" && (
          <Stream
            key={`${runId}-s1`}
            path={`M${SUB.left.x},${SUB.left.y + 22} L${SUB.left.x},${TRUST_Y - 11}`}
            dur={0.9}
            color="#fbbf24"
          />
        )}
        {sub2 && sub2.phase === "checking" && (
          <Stream
            key={`${runId}-s2`}
            path={`M${SUB.right.x},${SUB.right.y + 22} L${SUB.right.x},${TRUST_Y} L${DOC.x},${DOC.y - 26}`}
            dur={1.4}
            color="#fbbf24"
          />
        )}

        {/* ---- blocked burst under sub1 ---- */}
        {sub1 && sub1.phase === "denied" && (
          <g>
            <circle cx={SUB.left.x} cy={TRUST_Y - 13} r={7} fill="none" stroke="#f87171" strokeWidth={1.4}>
              <animate attributeName="r" values="6;13" dur="1.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;0" dur="1.2s" repeatCount="indefinite" />
            </circle>
            <circle cx={SUB.left.x} cy={TRUST_Y - 13} r={7} fill="#1a1416" stroke="#f87171" strokeWidth={1.4} />
            <path
              d={`M${SUB.left.x - 3},${TRUST_Y - 16} l6,6 M${SUB.left.x + 3},${TRUST_Y - 16} l-6,6`}
              stroke="#f87171"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* ---- doc store access pulse ---- */}
        {docActive && (
          <circle cx={DOC.x} cy={DOC.y} r={26} fill="none" stroke="#34d399" strokeWidth={1.2} opacity={0.5}>
            <animate attributeName="r" values="26;38" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0" dur="1.4s" repeatCount="indefinite" />
          </circle>
        )}

        {/* ---- nodes ---- */}
        <Node x={ORCH.x} y={ORCH.y} r={26} color="rgba(255,255,255,0.5)" emoji="🧭" pulse={orchActive && agents.length > 0} />
        {sub1 && <Node x={SUB.left.x} y={SUB.left.y} r={22} color={sub1Color} emoji={sub1.emoji} pulse={sub1.phase === "working" || sub1.phase === "spawning"} />}
        {sub2 && <Node x={SUB.right.x} y={SUB.right.y} r={22} color={sub2Color} emoji={sub2.emoji} pulse={sub2.phase === "working" || sub2.phase === "spawning"} />}
        <Node
          x={DOC.x}
          y={DOC.y}
          r={26}
          color={docActive ? "#34d399" : "rgba(255,255,255,0.25)"}
          emoji={docActive ? "📂" : "📁"}
        />

        {/* ---- labels ---- */}
        <text x={ORCH.x} y={ORCH.y + 40} fontSize={10} textAnchor="middle" fill="rgba(255,255,255,0.7)">
          Orchestrator
        </text>

        {sub1 && (
          <>
            <text x={SUB.left.x} y={SUB.left.y + 36} fontSize={10} textAnchor="middle" fill="rgba(255,255,255,0.7)">
              {sub1.name}
            </text>
            <text x={SUB.left.x} y={SUB.left.y + 48} fontSize={8.5} textAnchor="middle" fill={sub1.phase === "denied" ? "#f87171" : "rgba(255,255,255,0.35)"}>
              {sub1.phase === "denied" ? "blocked" : sub1.phase === "checking" ? "requesting…" : "extracting…"}
            </text>
          </>
        )}

        {sub2 && (
          <>
            <text x={SUB.right.x} y={SUB.right.y + 36} fontSize={10} textAnchor="middle" fill="rgba(255,255,255,0.7)">
              {sub2.name}
            </text>
            <text x={SUB.right.x} y={SUB.right.y + 48} fontSize={8.5} textAnchor="middle" fill={docActive ? "#34d399" : "rgba(255,255,255,0.35)"}>
              {sub2.phase === "done" ? "cleared" : sub2.phase === "accessing" ? "reading…" : sub2.phase === "checking" ? "requesting…" : "extracting…"}
            </text>
          </>
        )}

        <text x={DOC.x} y={DOC.y + 42} fontSize={10} textAnchor="middle" fill={docActive ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.4)"}>
          Doc Store
        </text>
        {sub2 && docActive && (
          <text x={DOC.x} y={DOC.y + 54} fontSize={8.5} textAnchor="middle" fill="#34d399">
            {sub2.phase === "done" ? `${sub2.metric}: ${sub2.result}` : sub2.docLabel}
          </text>
        )}

        <defs>
          <linearGradient id="scan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
