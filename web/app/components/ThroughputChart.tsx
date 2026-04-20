"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ThroughputPoint {
  t: number;
  ops: number;
}

interface ThroughputChartProps {
  data: ThroughputPoint[];
}

interface TooltipPayload {
  value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const ops = payload[0].value;
  return (
    <div className="bg-[#0d1a0d] border border-terminal-border rounded px-3 py-2 text-xs shadow-lg">
      <span className="text-terminal-green font-mono font-bold">
        {(ops / 1_000_000).toFixed(2)} M ops/s
      </span>
    </div>
  );
}

export function ThroughputChart({ data }: ThroughputChartProps) {
  const latest = data[data.length - 1]?.ops ?? 0;
  const avg = data.length ? data.reduce((s, d) => s + d.ops, 0) / data.length : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-4">
        <div>
          <span className="text-terminal-dim text-[10px] uppercase tracking-widest block">Current</span>
          <span className="text-terminal-green font-mono text-lg font-bold">
            {(latest / 1_000_000).toFixed(2)}
            <span className="text-xs ml-1 opacity-60">M ops/s</span>
          </span>
        </div>
        <div>
          <span className="text-terminal-dim text-[10px] uppercase tracking-widest block">Avg</span>
          <span className="text-terminal-dim font-mono text-sm">
            {(avg / 1_000_000).toFixed(2)}
            <span className="text-xs ml-1 opacity-60">M ops/s</span>
          </span>
        </div>
      </div>

      <div className="h-28">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="2 4" stroke="#1a2a1a" vertical={false} />
            <XAxis dataKey="t" hide />
            <YAxis
              stroke="#00aa55"
              tick={{ fill: "#00aa55", fontSize: 9 }}
              tickFormatter={(v: number) => `${(v / 1_000_000).toFixed(0)}M`}
              width={36}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1a2a1a" }} />
            <Bar
              dataKey="ops"
              fill="#00ff88"
              fillOpacity={0.6}
              radius={[2, 2, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
