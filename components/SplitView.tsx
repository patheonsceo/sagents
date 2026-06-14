"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIN_PERCENT = 20;
const MAX_PERCENT = 80;

export default function SplitView({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, raw)));
  }, []);

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: MouseEvent) => updateFromClientX(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updateFromClientX(e.touches[0].clientX);
    };
    const stop = () => setDragging(false);

    document.body.classList.add("dragging");
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", stop);

    return () => {
      document.body.classList.remove("dragging");
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", stop);
    };
  }, [dragging, updateFromClientX]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") setPercent((p) => Math.max(MIN_PERCENT, p - 2));
    if (e.key === "ArrowRight") setPercent((p) => Math.min(MAX_PERCENT, p + 2));
  };

  return (
    <div ref={containerRef} className="relative flex h-full w-full overflow-hidden">
      {/* Left pane */}
      <div className="h-full min-w-0 overflow-hidden" style={{ width: `${percent}%` }}>
        {left}
      </div>

      {/* Divider / handle */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={MIN_PERCENT}
        aria-valuemax={MAX_PERCENT}
        tabIndex={0}
        onMouseDown={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onTouchStart={() => setDragging(true)}
        onKeyDown={onKeyDown}
        className="group relative z-10 flex w-px shrink-0 cursor-col-resize items-center justify-center bg-white/10 transition-colors hover:bg-white/20 focus:outline-none"
      >
        {/* Wider invisible hit area */}
        <span className="absolute inset-y-0 -left-2 -right-2" />
        {/* Grip */}
        <span
          className={`absolute flex h-10 w-6 items-center justify-center rounded-full border border-white/15 bg-[#1a1a1c] shadow-lg transition-all group-hover:border-white/30 group-hover:scale-105 ${
            dragging ? "scale-110 border-white/40" : ""
          }`}
        >
          <span className="flex gap-[3px]">
            <span className="h-3.5 w-px bg-white/40" />
            <span className="h-3.5 w-px bg-white/40" />
          </span>
        </span>
      </div>

      {/* Right pane */}
      <div className="h-full min-w-0 flex-1 overflow-hidden">{right}</div>
    </div>
  );
}
