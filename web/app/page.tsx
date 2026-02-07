"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Area,
  AreaChart,
} from "recharts";

const FLAGS = [
  { id: "ALGO_STRATEGY_B", label: "ALGO_STRATEGY_B" },
  { id: "MARKET_MAKER_MODE", label: "MARKET_MAKER_MODE" },
  { id: "COLD_PATH_ENABLED", label: "COLD_PATH_ENABLED" },
  { id: "TAPE_AGGREGATION", label: "TAPE_AGGREGATION" },
];

function sampleLatency(): number {
  if (Math.random() < 0.02) return 140 + Math.random() * 20;
  return 40 + Math.random() * 10;
}

export default function Home() {
  const [latencyHistory, setLatencyHistory] = useState<{ t: number; ns: number }[]>([]);
  const [flagState, setFlagState] = useState<Record<string, boolean>>(
    FLAGS.reduce((acc, f) => ({ ...acc, [f.id]: false }), {})
  );

  const toggleFlag = useCallback((id: string) => {
    setFlagState((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  useEffect(() => {
    let t = 0;
    const data: { t: number; ns: number }[] = [];
    for (let i = 0; i < 60; i++) {
      data.push({ t: t++, ns: sampleLatency() });
    }
    setLatencyHistory(data);

    const id = setInterval(() => {
      setLatencyHistory((prev) => {
        const next = [...prev.slice(1), { t: t++, ns: sampleLatency() }];
        return next;
      });
    }, 500);
    return () => clearInterval(id);
  }, []);

  const chartData = useMemo(() => latencyHistory, [latencyHistory]);

  return (
    <main className="min-h-screen p-6 flex flex-col">
      <header className="border-b border-terminal-border pb-4 mb-6">
        <h1 className="text-xl tracking-wider text-terminal-green">OPTIFLUX</h1>
        <p className="text-terminal-dim text-sm mt-1">Zero-copy feature flags · live latency</p>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        <div className="lg:col-span-2 bg-terminal-panel border border-terminal-border rounded p-4">
          <h2 className="text-terminal-dim text-sm uppercase tracking-wider mb-4">
            System Latency (ns)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="latencyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00ff88" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00ff88" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 2" stroke="#1a2a1a" />
                <XAxis
                  dataKey="t"
                  stroke="#00aa55"
                  tick={{ fill: "#00aa55", fontSize: 10 }}
                  hide
                />
                <YAxis
                  stroke="#00aa55"
                  tick={{ fill: "#00aa55", fontSize: 10 }}
                  domain={[30, 180]}
                  unit=" ns"
                />
                <Tooltip
                  contentStyle={{
                    background: "#111",
                    border: "1px solid #1a2a1a",
                    borderRadius: 4,
                    color: "#00ff88",
                  }}
                  formatter={(value: number) => [value.toFixed(1) + " ns", "latency"]}
                />
                <Area
                  type="monotone"
                  dataKey="ns"
                  stroke="#00ff88"
                  strokeWidth={1.5}
                  fill="url(#latencyFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-terminal-panel border border-terminal-border rounded p-4">
          <h2 className="text-terminal-dim text-sm uppercase tracking-wider mb-4">
            Flag Control
          </h2>
          <ul className="space-y-3">
            {FLAGS.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between py-2 border-b border-terminal-border last:border-0"
              >
                <span className="text-terminal-green text-sm truncate mr-2">{f.label}</span>
                <button
                  type="button"
                  onClick={() => toggleFlag(f.id)}
                  className={`shrink-0 w-11 h-6 rounded-full transition-colors ${
                    flagState[f.id]
                      ? "bg-terminal-green"
                      : "bg-terminal-border"
                  }`}
                  aria-label={`Toggle ${f.label}`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-terminal-bg mt-0.5 transition-transform ${
                      flagState[f.id] ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="mt-8 pt-4 border-t border-terminal-border text-terminal-dim text-xs">
        System Status — Kernel: Linux 6.8 | Shm: /dev/shm/optiflux | CPU: AVX-512 Enabled
      </footer>
    </main>
  );
}
