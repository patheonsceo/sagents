"use client";

import { useState } from "react";

export default function ThinkingBlock({
  steps,
  active,
  seconds,
}: {
  steps: string[];
  active: boolean; // true while still reasoning
  seconds: number;
}) {
  const [open, setOpen] = useState(true);
  // Once done, default to collapsed unless the user expands it.
  const expanded = active ? true : open;

  return (
    <div className="mb-2 max-w-[85%] rounded-xl border border-white/10 bg-white/[0.03] text-xs">
      <button
        onClick={() => !active && setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-white/50"
        disabled={active}
      >
        {active ? (
          <span className="h-3 w-3 shrink-0 animate-spin rounded-full border border-white/20 border-t-white/70" />
        ) : (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="shrink-0 text-emerald-400/70"
          >
            <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <span className="font-medium">
          {active ? (
            <span className="animate-pulse">Thinking…</span>
          ) : (
            `Thought for ${seconds.toFixed(1)}s`
          )}
        </span>
        {!active && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className={`ml-auto shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {expanded && (
        <ul className="space-y-1.5 border-t border-white/[0.06] px-3 py-2.5">
          {steps.map((step, i) => {
            const isLast = i === steps.length - 1;
            const stepActive = active && isLast;
            return (
              <li
                key={i}
                className="flex animate-[fadeIn_0.3s_ease] items-center gap-2 text-white/45"
              >
                {stepActive ? (
                  <span className="h-2.5 w-2.5 shrink-0 animate-spin rounded-full border border-white/20 border-t-white/60" />
                ) : (
                  <span className="flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                    <span className="h-1 w-1 rounded-full bg-white/40" />
                  </span>
                )}
                <span>{step}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
