"use client";

import { useEffect, useState } from "react";

interface Metric {
  label: string;
  value: number;
  unit: string;
  max: number;
  variant: "green" | "yellow" | "red";
}

function Bar({ value, max, variant }: { value: number; max: number; variant: Metric["variant"] }) {
  const pct = Math.min(100, (value / max) * 100);
  const colors = {
    green: "bg-terminal-green",
    yellow: "bg-terminal-yellow",
    red: "bg-terminal-red",
  };
  return (
    <div className="h-1.5 rounded-full bg-terminal-border overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${colors[variant]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function jitter(base: number, range: number) {
  return base + (Math.random() - 0.5) * range;
}

export function SystemMetrics() {
  const [metrics, setMetrics] = useState<Metric[]>([
    { label: "CPU Core 0", value: 12, unit: "%", max: 100, variant: "green" },
    { label: "CPU Core 1", value: 8, unit: "%", max: 100, variant: "green" },
    { label: "Memory RSS", value: 48, unit: "MB", max: 256, variant: "green" },
    { label: "SHM Usage", value: 4096, unit: "B", max: 65536, variant: "green" },
    { label: "Cache Hit", value: 98.4, unit: "%", max: 100, variant: "green" },
    { label: "IPC Calls", value: 24500, unit: "/s", max: 100000, variant: "green" },
  ]);

  useEffect(() => {
    const id = setInterval(() => {
      setMetrics((prev) =>
        prev.map((m) => {
          let newVal = m.value;
          if (m.label === "CPU Core 0") newVal = Math.max(2, Math.min(95, jitter(m.value, 8)));
          else if (m.label === "CPU Core 1") newVal = Math.max(1, Math.min(80, jitter(m.value, 6)));
          else if (m.label === "Memory RSS") newVal = Math.max(40, Math.min(200, jitter(m.value, 3)));
          else if (m.label === "Cache Hit") newVal = Math.max(90, Math.min(100, jitter(m.value, 1)));
          else if (m.label === "IPC Calls") newVal = Math.max(10000, Math.min(90000, jitter(m.value, 3000)));
          const variant: Metric["variant"] =
            newVal / m.max > 0.85 ? "red" : newVal / m.max > 0.6 ? "yellow" : "green";
          return { ...m, value: newVal, variant };
        })
      );
    }, 1200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-3">
      {metrics.map((m) => (
        <div key={m.label} className="space-y-1">
          <div className="flex justify-between items-baseline">
            <span className="text-terminal-dim text-[10px] uppercase tracking-wider">{m.label}</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                m.variant === "red"
                  ? "text-terminal-red"
                  : m.variant === "yellow"
                  ? "text-terminal-yellow"
                  : "text-terminal-green"
              }`}
            >
              {m.label === "IPC Calls"
                ? `${(m.value / 1000).toFixed(1)}k${m.unit}`
                : m.label === "Memory RSS"
                ? `${m.value.toFixed(0)}${m.unit}`
                : `${m.value.toFixed(1)}${m.unit}`}
            </span>
          </div>
          <Bar value={m.value} max={m.max} variant={m.variant} />
        </div>
      ))}
    </div>
  );
}
