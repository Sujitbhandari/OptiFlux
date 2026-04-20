"use client";

interface KpiItem {
  label: string;
  value: string;
  sub?: string;
  variant?: "green" | "yellow" | "red" | "dim";
}

interface KpiStripProps {
  items: KpiItem[];
}

const variantStyles = {
  green: "text-terminal-green",
  yellow: "text-terminal-yellow",
  red: "text-terminal-red",
  dim: "text-terminal-dim",
};

export function KpiStrip({ items }: KpiStripProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
      {items.map((item) => {
        const color = variantStyles[item.variant ?? "green"];
        return (
          <div
            key={item.label}
            className="bg-terminal-panel border border-terminal-border rounded px-4 py-3 panel-glow"
          >
            <div className="text-[9px] uppercase tracking-widest text-terminal-dim mb-1">
              {item.label}
            </div>
            <div className={`font-mono text-lg font-bold tabular-nums leading-none ${color}`}>
              {item.value}
            </div>
            {item.sub && (
              <div className="text-[10px] text-terminal-dim mt-0.5 opacity-70">{item.sub}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
