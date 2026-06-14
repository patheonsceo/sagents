"use client";

import type { AgentNode, AgentPhase } from "@/lib/agents";

// Fixed graph coordinate space; the SVG scales to fit the panel.
const VB = { w: 400, h: 486 };
const ORCH = { x: 200, y: 52, r: 25 };
const SUB_Y = 176;
const SUB_R = 22;
const TRUST_Y = 286;
const RES_Y = 410;
const RES_R = 22;

const COLOR: Record<AgentPhase, string> = {
  spawning: "#38bdf8",
  working: "#38bdf8",
  checking: "#fbbf24",
  denied: "#f87171",
  accessing: "#34d399",
  done: "#34d399",
};

// Even horizontal lane positions for N agents.
function lanes(n: number): number[] {
  if (n <= 1) return [VB.w / 2];
  const x0 = 64;
  const x1 = VB.w - 64;
  return Array.from({ length: n }, (_, i) => x0 + (i * (x1 - x0)) / (n - 1));
}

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
      <text x={x} y={y} fontSize={r > 23 ? 19 : 16} textAnchor="middle" dominantBaseline="central">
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
  const xs = lanes(agents.length || 1);
  const orchActive = agents.some((a) => a.phase !== "done" && a.phase !== "denied");

  return (
    <div className="flex flex-1 items-center justify-center overflow-hidden p-8">
      <svg
        viewBox={`0 0 ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        style={{ maxHeight: 540, maxWidth: 460 }}
      >
        {/* ---- guide routes (faint) ---- */}
        <g stroke="rgba(255,255,255,0.05)" strokeWidth={1.25} fill="none">
          {agents.map((a, i) => (
            <path
              key={`g-${a.id}`}
              d={`M${xs[i]},${SUB_Y + SUB_R} L${xs[i]},${RES_Y - RES_R}`}
            />
          ))}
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
            {agents.map((a, i) => (
              <line key={`l-${a.id}`} className="march" x1={ORCH.x} y1={ORCH.y + ORCH.r} x2={xs[i]} y2={SUB_Y - SUB_R} />
            ))}
          </g>
        )}

        {/* ---- trust layer wall ---- */}
        {agents.length > 0 && (
          <g style={{ animation: "fadeIn 0.6s ease both" }}>
            <rect x={24} y={TRUST_Y - 9} width={VB.w - 48} height={18} rx={4} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.15)" />
            <rect
              x={24}
              y={TRUST_Y - 9}
              width={VB.w - 48}
              height={18}
              rx={4}
              fill="url(#scan)"
              style={{ animation: "trustScan 2.4s ease-in-out infinite" }}
            />
            {/* per-lane gate segments */}
            {agents.map((a, i) => {
              const lit = a.phase === "checking" || a.phase === "denied" || a.phase === "accessing" || a.phase === "done";
              if (!lit) return null;
              const ok = a.phase === "accessing" || a.phase === "done";
              const bad = a.phase === "denied";
              const fill = bad ? "rgba(248,113,113,0.18)" : ok ? "rgba(52,211,153,0.16)" : "rgba(251,191,36,0.16)";
              const stroke = bad ? "rgba(248,113,113,0.5)" : ok ? "rgba(52,211,153,0.5)" : "rgba(251,191,36,0.4)";
              return <rect key={`seg-${a.id}`} x={xs[i] - 26} y={TRUST_Y - 9} width={52} height={18} rx={4} fill={fill} stroke={stroke} />;
            })}
            <text className="font-mono" x={VB.w / 2} y={TRUST_Y + 1} fontSize={8} letterSpacing={3} textAnchor="middle" dominantBaseline="central" fill="rgba(255,255,255,0.45)">
              TRUST LAYER
            </text>
          </g>
        )}

        {/* ---- request streams (checking → amber, travelling toward the wall) ---- */}
        {agents.map((a, i) =>
          a.phase === "checking" ? (
            <Stream
              key={`${runId}-st-${a.id}`}
              path={
                a.access === "granted"
                  ? `M${xs[i]},${SUB_Y + SUB_R} L${xs[i]},${RES_Y - RES_R}`
                  : `M${xs[i]},${SUB_Y + SUB_R} L${xs[i]},${TRUST_Y - 11}`
              }
              dur={a.access === "granted" ? 1.4 : 0.9}
              color="#fbbf24"
            />
          ) : null,
        )}

        {/* ---- data-access streams (granted → green, data flowing back up) ---- */}
        {agents.map((a, i) => {
          const flowing = a.access === "granted" && (a.phase === "accessing" || a.phase === "done");
          if (!flowing) return null;
          return (
            <g key={`flow-${a.id}`}>
              <line
                className="march"
                x1={xs[i]}
                y1={RES_Y - RES_R}
                x2={xs[i]}
                y2={SUB_Y + SUB_R}
                stroke="rgba(52,211,153,0.4)"
                strokeWidth={1.4}
                strokeDasharray="1 6"
                strokeLinecap="round"
              />
              <Stream
                key={`${runId}-data-${a.id}`}
                path={`M${xs[i]},${RES_Y - RES_R} L${xs[i]},${SUB_Y + SUB_R}`}
                dur={1.5}
                color="#34d399"
              />
            </g>
          );
        })}

        {/* ---- blocked bursts ---- */}
        {agents.map((a, i) =>
          a.phase === "denied" ? (
            <g key={`blk-${a.id}`}>
              <circle cx={xs[i]} cy={TRUST_Y - 13} r={7} fill="none" stroke="#f87171" strokeWidth={1.4}>
                <animate attributeName="r" values="6;13" dur="1.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;0" dur="1.2s" repeatCount="indefinite" />
              </circle>
              <circle cx={xs[i]} cy={TRUST_Y - 13} r={7} fill="#1a1416" stroke="#f87171" strokeWidth={1.4} />
              <path d={`M${xs[i] - 3},${TRUST_Y - 16} l6,6 M${xs[i] + 3},${TRUST_Y - 16} l-6,6`} stroke="#f87171" strokeWidth={1.6} strokeLinecap="round" />
            </g>
          ) : null,
        )}

        {/* ---- resource access pulses ---- */}
        {agents.map((a, i) => {
          const lit = a.phase === "accessing" || a.phase === "done";
          return lit ? (
            <circle key={`rp-${a.id}`} cx={xs[i]} cy={RES_Y} r={RES_R} fill="none" stroke="#34d399" strokeWidth={1.2} opacity={0.5}>
              <animate attributeName="r" values={`${RES_R};${RES_R + 12}`} dur="1.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0" dur="1.4s" repeatCount="indefinite" />
            </circle>
          ) : null;
        })}

        {/* ---- nodes ---- */}
        <Node x={ORCH.x} y={ORCH.y} r={ORCH.r} color="rgba(255,255,255,0.5)" emoji="🧭" pulse={orchActive && agents.length > 0} />

        {agents.map((a, i) => (
          <Node
            key={`sub-${a.id}`}
            x={xs[i]}
            y={SUB_Y}
            r={SUB_R}
            color={COLOR[a.phase]}
            emoji={a.emoji}
            pulse={a.phase === "working" || a.phase === "spawning"}
          />
        ))}

        {agents.map((a, i) => {
          const lit = a.phase === "accessing" || a.phase === "done";
          const denied = a.phase === "denied";
          const color = denied ? "#f87171" : lit ? "#34d399" : "rgba(255,255,255,0.22)";
          return (
            <Node key={`res-${a.id}`} x={xs[i]} y={RES_Y} r={RES_R} color={color} emoji={denied ? "🔒" : a.resourceEmoji} />
          );
        })}

        {/* ---- labels ---- */}
        <text x={ORCH.x} y={ORCH.y + ORCH.r + 13} fontSize={10} textAnchor="middle" fill="rgba(255,255,255,0.7)">
          Copilot
        </text>

        {agents.map((a, i) => {
          const sub =
            a.phase === "denied"
              ? "blocked"
              : a.phase === "checking"
                ? "requesting…"
                : a.phase === "accessing"
                  ? "accessing…"
                  : a.phase === "done"
                    ? "done"
                    : "working…";
          const subColor = a.phase === "denied" ? "#f87171" : a.phase === "done" ? "#34d399" : "rgba(255,255,255,0.35)";
          const lit = a.phase === "accessing" || a.phase === "done";
          return (
            <g key={`lbl-${a.id}`}>
              <text x={xs[i]} y={SUB_Y + SUB_R + 12} fontSize={9.5} textAnchor="middle" fill="rgba(255,255,255,0.7)">
                {a.name}
              </text>
              <text x={xs[i]} y={SUB_Y + SUB_R + 23} fontSize={8} textAnchor="middle" fill={subColor}>
                {sub}
              </text>
              <text x={xs[i]} y={RES_Y + RES_R + 12} fontSize={9.5} textAnchor="middle" fill={lit ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.4)"}>
                {a.resource}
              </text>
              <text className="font-mono" x={xs[i]} y={RES_Y + RES_R + 22} fontSize={8} textAnchor="middle" fill={a.phase === "done" ? "#34d399" : a.phase === "denied" ? "#f87171" : "rgba(255,255,255,0.3)"}>
                {a.phase === "done" ? a.result : a.phase === "denied" ? "locked" : a.resourceLabel}
              </text>
            </g>
          );
        })}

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
