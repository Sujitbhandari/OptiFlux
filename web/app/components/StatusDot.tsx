"use client";

interface StatusDotProps {
  status: "online" | "offline" | "warning" | "idle";
  label?: string;
  pulse?: boolean;
}

const statusConfig = {
  online: { color: "bg-terminal-green", textColor: "text-terminal-green", label: "ONLINE" },
  offline: { color: "bg-terminal-red", textColor: "text-terminal-red", label: "OFFLINE" },
  warning: { color: "bg-terminal-yellow", textColor: "text-terminal-yellow", label: "WARNING" },
  idle: { color: "bg-terminal-dim", textColor: "text-terminal-dim", label: "IDLE" },
};

export function StatusDot({ status, label, pulse = true }: StatusDotProps) {
  const config = statusConfig[status];
  return (
    <div className="flex items-center gap-1.5">
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${config.color}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.color}`} />
      </span>
      {(label !== undefined ? label : config.label) && (
        <span className={`text-[10px] uppercase tracking-wider ${config.textColor}`}>
          {label ?? config.label}
        </span>
      )}
    </div>
  );
}
