"use client";

interface FlagDef {
  id: string;
  label: string;
  description: string;
  category: "algo" | "market" | "path" | "data";
  shortcut?: string;
}

const CATEGORY_COLORS = {
  algo: "text-terminal-green",
  market: "text-terminal-yellow",
  path: "text-terminal-dim",
  data: "text-[#00ccff]",
};

const CATEGORY_LABELS = {
  algo: "ALGO",
  market: "MKT",
  path: "PATH",
  data: "DATA",
};

interface FlagControlProps {
  flags: FlagDef[];
  state: Record<string, boolean>;
  onToggle: (id: string) => void;
  toggleCounts?: Record<string, number>;
  lastChanged?: Record<string, string>;
}

export type { FlagDef };

export function FlagControl({ flags, state, onToggle, toggleCounts = {}, lastChanged = {} }: FlagControlProps) {
  return (
    <ul className="space-y-2">
      {flags.map((f) => {
        const active = state[f.id];
        const catColor = CATEGORY_COLORS[f.category];
        return (
          <li
            key={f.id}
            className={`rounded border transition-all duration-300 ${
              active
                ? "border-terminal-green/40 bg-terminal-green/5"
                : "border-terminal-border bg-transparent"
            }`}
          >
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex-1 min-w-0 mr-3">
                <div className="flex items-center gap-2 mb-0.5">
                  <span
                    className={`text-[9px] uppercase tracking-widest font-bold ${catColor} border px-1 py-0.5 rounded border-current opacity-70`}
                  >
                    {CATEGORY_LABELS[f.category]}
                  </span>
                  {f.shortcut && (
                    <kbd className="text-[9px] text-terminal-dim border border-terminal-border rounded px-1 opacity-60">
                      {f.shortcut}
                    </kbd>
                  )}
                </div>
                <span className="text-terminal-green text-xs font-mono block truncate">{f.label}</span>
                <span className="text-terminal-dim text-[10px] leading-tight">{f.description}</span>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggle(f.id)}
                  aria-pressed={active}
                  aria-label={`Toggle ${f.label}`}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-1 focus:ring-terminal-green focus:ring-offset-1 focus:ring-offset-terminal-bg ${
                    active ? "bg-terminal-green" : "bg-terminal-border"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform duration-300 shadow-sm ${
                      active
                        ? "translate-x-5 bg-terminal-bg"
                        : "translate-x-0 bg-terminal-dim"
                    }`}
                  />
                </button>
                {toggleCounts[f.id] !== undefined && (
                  <span className="text-[9px] text-terminal-dim tabular-nums">
                    ×{toggleCounts[f.id]}
                  </span>
                )}
              </div>
            </div>

            {active && lastChanged[f.id] && (
              <div className="px-3 pb-2 text-[9px] text-terminal-dim border-t border-terminal-green/10">
                enabled {lastChanged[f.id]}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
