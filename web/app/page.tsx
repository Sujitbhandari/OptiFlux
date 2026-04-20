"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { PanelCard } from "./components/PanelCard";
import { LatencyChart } from "./components/LatencyChart";
import { ThroughputChart } from "./components/ThroughputChart";
import { SystemMetrics } from "./components/SystemMetrics";
import { FlagControl, type FlagDef } from "./components/FlagControl";
import { ActivityLog, type LogEntry } from "./components/ActivityLog";
import { AlertBanner, type Alert } from "./components/AlertBanner";
import { KpiStrip } from "./components/KpiStrip";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

const FLAGS: FlagDef[] = [
  {
    id: "ALGO_STRATEGY_B",
    label: "ALGO_STRATEGY_B",
    description: "Switches execution to alternate algo path B",
    category: "algo",
    shortcut: "1",
  },
  {
    id: "MARKET_MAKER_MODE",
    label: "MARKET_MAKER_MODE",
    description: "Enable passive market-making quote logic",
    category: "market",
    shortcut: "2",
  },
  {
    id: "COLD_PATH_ENABLED",
    label: "COLD_PATH_ENABLED",
    description: "Allow fallback to cold execution path",
    category: "path",
    shortcut: "3",
  },
  {
    id: "TAPE_AGGREGATION",
    label: "TAPE_AGGREGATION",
    description: "Aggregate tape feed into consolidated view",
    category: "data",
    shortcut: "4",
  },
  {
    id: "RISK_GUARD",
    label: "RISK_GUARD",
    description: "Hard-stop risk checks on every order",
    category: "algo",
    shortcut: "5",
  },
  {
    id: "ORDER_THROTTLE",
    label: "ORDER_THROTTLE",
    description: "Rate-limit outbound order messages",
    category: "market",
    shortcut: "6",
  },
];

function sampleLatency(): number {
  if (Math.random() < 0.025) return 130 + Math.random() * 40;
  return 40 + Math.random() * 12;
}

function sampleThroughput(prevOps: number): number {
  const base = 18_000_000;
  const delta = (Math.random() - 0.5) * 4_000_000;
  return Math.max(5_000_000, Math.min(30_000_000, prevOps + delta)) || base;
}

function nowTs(): string {
  return new Date().toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

let logCounter = 0;
let alertCounter = 0;
let tickCounter = 0;

const BOOT_LOGS: LogEntry[] = [
  { id: logCounter++, ts: nowTs(), level: "INFO", message: "OptiFlux v2.0 initializing…" },
  { id: logCounter++, ts: nowTs(), level: "INFO", message: "SHM segment /optiflux opened (64 KiB)" },
  { id: logCounter++, ts: nowTs(), level: "INFO", message: "Flag table mapped at 0x7f8a00000000 (cache-aligned)" },
  { id: logCounter++, ts: nowTs(), level: "INFO", message: "Benchmark ready: 100M iterations @ relaxed atomics" },
  { id: logCounter++, ts: nowTs(), level: "DEBUG", message: "AVX-512 VNNI detected, enabling fast path" },
];

export default function Home() {
  const [latencyHistory, setLatencyHistory] = useState<{ t: number; ns: number }[]>([]);
  const [throughputHistory, setThroughputHistory] = useState<{ t: number; ops: number }[]>([]);
  const [flagState, setFlagState] = useState<Record<string, boolean>>(
    FLAGS.reduce((acc, f) => ({ ...acc, [f.id]: false }), {})
  );
  const [toggleCounts, setToggleCounts] = useState<Record<string, number>>(
    FLAGS.reduce((acc, f) => ({ ...acc, [f.id]: 0 }), {})
  );
  const [lastChanged, setLastChanged] = useState<Record<string, string>>({});
  const [logEntries, setLogEntries] = useState<LogEntry[]>(BOOT_LOGS);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<"online" | "offline" | "warning">("online");
  const [spikeCount, setSpikeCount] = useState(0);
  const [showShortcutHint, setShowShortcutHint] = useState(false);

  const throughputRef = useRef(18_000_000);

  const addLog = useCallback((level: LogEntry["level"], message: string) => {
    setLogEntries((prev) => [
      ...prev,
      { id: logCounter++, ts: nowTs(), level, message },
    ]);
  }, []);

  const addAlert = useCallback((level: Alert["level"], message: string, ttl = 5000) => {
    setAlerts((prev) => [...prev, { id: alertCounter++, level, message, ttl }]);
  }, []);

  const dismissAlert = useCallback((id: number) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const toggleFlag = useCallback(
    (id: string) => {
      setFlagState((prev) => {
        const next = { ...prev, [id]: !prev[id] };
        const nowEnabled = next[id];
        const ts = nowTs();
        setToggleCounts((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
        setLastChanged((lc) => ({ ...lc, [id]: ts }));
        addLog("INFO", `Flag ${id} → ${nowEnabled ? "ENABLED" : "DISABLED"}`);
        addAlert("info", `${id} ${nowEnabled ? "enabled" : "disabled"}`, 3000);
        return next;
      });
    },
    [addLog, addAlert]
  );

  useEffect(() => {
    let t = 0;
    const latData: { t: number; ns: number }[] = [];
    const tpData: { t: number; ops: number }[] = [];
    for (let i = 0; i < 60; i++) {
      latData.push({ t: t, ns: sampleLatency() });
      tpData.push({ t: t, ops: sampleThroughput(throughputRef.current) });
      throughputRef.current = tpData[tpData.length - 1].ops;
      t++;
    }
    setLatencyHistory(latData);
    setThroughputHistory(tpData);

    const id = setInterval(() => {
      const ns = sampleLatency();
      const ops = sampleThroughput(throughputRef.current);
      throughputRef.current = ops;
      tickCounter++;

      setLatencyHistory((prev) => [...prev.slice(1), { t: t, ns }]);
      setThroughputHistory((prev) => [...prev.slice(1), { t: t, ops }]);

      if (ns > 100) {
        setSpikeCount((c) => c + 1);
        if (ns > 140) {
          addLog("WARN", `Latency spike: ${ns.toFixed(1)} ns (threshold 140 ns)`);
          addAlert("warn", `High latency detected: ${ns.toFixed(1)} ns`, 4000);
        }
      }

      if (tickCounter % 30 === 0) {
        const roll = Math.random();
        if (roll < 0.05) {
          setConnectionStatus("warning");
          addLog("WARN", "SHM heartbeat delayed — network jitter");
          addAlert("warn", "SHM connection degraded", 3000);
          setTimeout(() => setConnectionStatus("online"), 3000);
        } else {
          setConnectionStatus("online");
        }
      }

      if (tickCounter % 20 === 0) {
        addLog("DEBUG", `tick=${tickCounter} | lat=${ns.toFixed(1)}ns | ops=${(ops / 1e6).toFixed(2)}M/s`);
      }

      t++;
    }, 500);
    return () => clearInterval(id);
  }, [addLog, addAlert]);

  const flagsEnabled = useMemo(
    () => Object.values(flagState).filter(Boolean).length,
    [flagState]
  );

  const latestLatency = latencyHistory[latencyHistory.length - 1]?.ns ?? 0;
  const latestOps = throughputHistory[throughputHistory.length - 1]?.ops ?? 0;
  const avgLatency = useMemo(() => {
    if (!latencyHistory.length) return 0;
    return latencyHistory.reduce((s, d) => s + d.ns, 0) / latencyHistory.length;
  }, [latencyHistory]);

  const kpiItems = useMemo(() => [
    {
      label: "Latency Now",
      value: `${latestLatency.toFixed(1)} ns`,
      sub: `avg ${avgLatency.toFixed(1)} ns`,
      variant: (latestLatency > 120 ? "red" : latestLatency > 80 ? "yellow" : "green") as "green" | "yellow" | "red",
    },
    {
      label: "Throughput",
      value: `${(latestOps / 1_000_000).toFixed(1)}M`,
      sub: "ops / sec",
      variant: "green" as const,
    },
    {
      label: "Active Flags",
      value: `${flagsEnabled} / ${FLAGS.length}`,
      sub: flagsEnabled === 0 ? "none active" : `${FLAGS.filter((f) => flagState[f.id]).map((f) => f.shortcut).join(", ")} active`,
      variant: (flagsEnabled > 0 ? "green" : "dim") as "green" | "dim",
    },
    {
      label: "Spikes",
      value: String(spikeCount),
      sub: "total detected",
      variant: (spikeCount > 10 ? "red" : spikeCount > 3 ? "yellow" : "dim") as "red" | "yellow" | "dim",
    },
  ], [latestLatency, avgLatency, latestOps, flagsEnabled, flagState, spikeCount]);

  useKeyboardShortcuts(
    FLAGS.map((f, i) => ({
      key: String(i + 1),
      handler: () => toggleFlag(f.id),
      description: `Toggle ${f.label}`,
    }))
  );

  useKeyboardShortcuts([
    {
      key: "?",
      handler: () => setShowShortcutHint((v) => !v),
      description: "Show shortcut help",
    },
  ]);

  return (
    <main className="min-h-screen px-4 sm:px-6 py-6 flex flex-col terminal-flicker">
      <Header connectionStatus={connectionStatus} />

      <AlertBanner alerts={alerts} onDismiss={dismissAlert} />

      {showShortcutHint && (
        <div className="mb-4 border border-terminal-border rounded bg-terminal-panel p-3 text-[11px] text-terminal-dim">
          <div className="flex justify-between items-center mb-2">
            <span className="text-terminal-green text-xs uppercase tracking-wider">Keyboard Shortcuts</span>
            <button
              type="button"
              onClick={() => setShowShortcutHint(false)}
              className="text-terminal-dim hover:text-terminal-green transition-colors"
            >
              ×
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {FLAGS.map((f) => (
              <div key={f.id} className="flex items-center gap-2">
                <kbd className="border border-terminal-border rounded px-1.5 py-0.5 text-terminal-green">
                  {f.shortcut}
                </kbd>
                <span className="truncate">{f.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <kbd className="border border-terminal-border rounded px-1.5 py-0.5 text-terminal-green">?</kbd>
              <span>Toggle this panel</span>
            </div>
          </div>
        </div>
      )}

      <KpiStrip items={kpiItems} />

      {/* Row 1: Latency + Flags */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <PanelCard
          title="System Latency"
          className="lg:col-span-2"
          badge="LIVE"
          badgeVariant="green"
        >
          <LatencyChart data={latencyHistory} />
        </PanelCard>

        <PanelCard
          title="Flag Control"
          badge={`${flagsEnabled}/${FLAGS.length}`}
          badgeVariant={flagsEnabled > 0 ? "green" : "dim"}
          action={
            <button
              type="button"
              onClick={() => setShowShortcutHint((v) => !v)}
              className="text-[9px] text-terminal-dim border border-terminal-border rounded px-1.5 py-0.5 hover:text-terminal-green hover:border-terminal-green transition-colors"
              title="Show keyboard shortcuts"
            >
              ?
            </button>
          }
        >
          <FlagControl
            flags={FLAGS}
            state={flagState}
            onToggle={toggleFlag}
            toggleCounts={toggleCounts}
            lastChanged={lastChanged}
          />
        </PanelCard>
      </section>

      {/* Row 2: Throughput + System Metrics + Activity Log */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 flex-1">
        <PanelCard title="Throughput" badge="OPS/S" badgeVariant="dim">
          <ThroughputChart data={throughputHistory} />
        </PanelCard>

        <PanelCard title="System Resources" badge="SIM" badgeVariant="dim">
          <SystemMetrics />
        </PanelCard>

        <PanelCard
          title="Activity Log"
          badge={`${logEntries.length}`}
          badgeVariant="dim"
          className="md:col-span-2 xl:col-span-1"
        >
          <ActivityLog entries={logEntries} />
        </PanelCard>
      </section>

      <Footer
        spikeCount={spikeCount}
        flagsEnabled={flagsEnabled}
        totalFlags={FLAGS.length}
        connectionStatus={connectionStatus}
      />
    </main>
  );
}
