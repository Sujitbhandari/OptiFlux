"use client";

interface MetricBadgeProps {
  label: string;
  value: string | number;
  unit?: string;
  variant?: "green" | "red" | "yellow" | "dim";
  size?: "sm" | "md" | "lg";
}

const variantStyles = {
  green: "text-terminal-green border-terminal-green/30 bg-terminal-green/5",
  red: "text-terminal-red border-terminal-red/30 bg-terminal-red/5",
  yellow: "text-terminal-yellow border-terminal-yellow/30 bg-terminal-yellow/5",
  dim: "text-terminal-dim border-terminal-border bg-terminal-panel",
};

const sizeStyles = {
  sm: { label: "text-[9px]", value: "text-xs" },
  md: { label: "text-[10px]", value: "text-sm" },
  lg: { label: "text-xs", value: "text-lg" },
};

export function MetricBadge({
  label,
  value,
  unit,
  variant = "dim",
  size = "md",
}: MetricBadgeProps) {
  const s = sizeStyles[size];
  return (
    <div
      className={`border rounded px-3 py-2 flex flex-col gap-0.5 ${variantStyles[variant]}`}
    >
      <span className={`uppercase tracking-widest ${s.label} opacity-70`}>{label}</span>
      <span className={`font-mono font-semibold ${s.value}`}>
        {value}
        {unit && <span className="text-[0.7em] ml-0.5 opacity-60">{unit}</span>}
      </span>
    </div>
  );
}
