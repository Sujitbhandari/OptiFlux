"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import { MetricBadge } from "./MetricBadge";

interface DataPoint {
  t: number;
  ns: number;
}

interface LatencyChartProps {
  data: DataPoint[];
}

function percentile(sorted: number[], p: number): number {
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

interface TooltipPayload {
  value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: number;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const ns = payload[0].value;
  const isSpike = ns > 100;
  return (
    <div className="bg-[#0d1a0d] border border-terminal-border rounded px-3 py-2 text-xs shadow-lg">
      <div className={`font-mono font-bold ${isSpike ? "text-terminal-red" : "text-terminal-green"}`}>
        {ns.toFixed(1)} ns
      </div>
      {isSpike && (
        <div className="text-terminal-red text-[10px] mt-0.5">⚠ latency spike</div>
      )}
    </div>
  );
}

export function LatencyChart({ data }: LatencyChartProps) {
  const stats = useMemo(() => {
    if (!data.length) return { p50: 0, p95: 0, p99: 0, avg: 0, min: 0, max: 0 };
    const sorted = [...data.map((d) => d.ns)].sort((a, b) => a - b);
    const avg = sorted.reduce((s, v) => s + v, 0) / sorted.length;
    return {
      p50: percentile(sorted, 50),
      p95: percentile(sorted, 95),
      p99: percentile(sorted, 99),
      avg,
      min: sorted[0],
      max: sorted[sorted.length - 1],
    };
  }, [data]);

  const p99Color = stats.p99 > 120 ? "red" : stats.p99 > 80 ? "yellow" : "green";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <MetricBadge label="P50" value={stats.p50.toFixed(1)} unit="ns" variant="green" />
        <MetricBadge label="P95" value={stats.p95.toFixed(1)} unit="ns" variant="yellow" />
        <MetricBadge label="P99" value={stats.p99.toFixed(1)} unit="ns" variant={p99Color} />
        <MetricBadge label="AVG" value={stats.avg.toFixed(1)} unit="ns" variant="dim" />
        <MetricBadge label="MIN" value={stats.min.toFixed(1)} unit="ns" variant="dim" />
        <MetricBadge label="MAX" value={stats.max.toFixed(1)} unit="ns" variant="dim" />
      </div>

      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="latencyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00ff88" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#00ff88" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="#1a2a1a" vertical={false} />
            <XAxis dataKey="t" stroke="#1a2a1a" tick={false} axisLine={false} />
            <YAxis
              stroke="#00aa55"
              tick={{ fill: "#00aa55", fontSize: 9 }}
              domain={[30, 180]}
              unit=" ns"
              width={52}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={stats.p99}
              stroke="#ff4444"
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
            <ReferenceLine
              y={stats.p50}
              stroke="#00ff88"
              strokeDasharray="3 3"
              strokeOpacity={0.3}
            />
            <Area
              type="monotone"
              dataKey="ns"
              stroke="#00ff88"
              strokeWidth={1.5}
              fill="url(#latencyFill)"
              dot={false}
              activeDot={{ r: 3, fill: "#00ff88", strokeWidth: 0 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-terminal-dim text-[10px] text-right">
        — p99 threshold &nbsp;— p50 median · last 60 samples · 500ms interval
      </p>
    </div>
  );
}
