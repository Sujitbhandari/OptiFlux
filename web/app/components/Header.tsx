"use client";

import { useEffect, useState } from "react";
import { StatusDot } from "./StatusDot";

interface HeaderProps {
  connectionStatus: "online" | "offline" | "warning";
}

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function Header({ connectionStatus }: HeaderProps) {
  const [now, setNow] = useState<Date | null>(null);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    setNow(new Date());
    const tick = setInterval(() => {
      setNow(new Date());
      setUptime((u) => u + 1);
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const timeStr = now
    ? now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "--:--:--";
  const dateStr = now
    ? now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "2-digit", year: "numeric" })
    : "--- --- --  ----";

  return (
    <header className="border-b border-terminal-border pb-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl tracking-[0.3em] text-terminal-green font-bold glow-text">
              OPTIFLUX
            </h1>
            <span className="hidden sm:inline text-terminal-dim text-xs border border-terminal-border px-2 py-0.5 rounded">
              v2.0
            </span>
          </div>
          <p className="text-terminal-dim text-xs mt-1 tracking-wide">
            Zero-copy shared-memory feature flags · real-time latency monitor
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <div className="flex flex-col items-end gap-1">
            <span className="text-terminal-green font-mono tabular-nums text-sm tracking-wider">
              {timeStr}
            </span>
            <span className="text-terminal-dim">{dateStr}</span>
          </div>

          <div className="flex flex-col items-start gap-1.5 border-l border-terminal-border pl-4">
            <StatusDot status={connectionStatus} />
            <div className="flex items-center gap-1.5 text-terminal-dim">
              <span className="opacity-60">UP</span>
              <span className="font-mono tabular-nums">{formatUptime(uptime)}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
