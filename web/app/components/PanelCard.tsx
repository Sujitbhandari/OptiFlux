"use client";

import { ReactNode } from "react";

interface PanelCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  badge?: string;
  badgeVariant?: "green" | "red" | "yellow" | "dim";
  action?: ReactNode;
}

const badgeStyles: Record<NonNullable<PanelCardProps["badgeVariant"]>, string> = {
  green: "text-terminal-green border-terminal-green",
  red: "text-terminal-red border-terminal-red",
  yellow: "text-terminal-yellow border-terminal-yellow",
  dim: "text-terminal-dim border-terminal-border",
};

export function PanelCard({
  title,
  children,
  className = "",
  badge,
  badgeVariant = "dim",
  action,
}: PanelCardProps) {
  return (
    <div
      className={`bg-terminal-panel border border-terminal-border rounded panel-glow flex flex-col ${className}`}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-terminal-border">
        <h2 className="text-terminal-dim text-xs uppercase tracking-widest font-mono">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {badge && (
            <span
              className={`text-[10px] uppercase tracking-wider border px-1.5 py-0.5 rounded ${badgeStyles[badgeVariant]}`}
            >
              {badge}
            </span>
          )}
          {action}
        </div>
      </div>
      <div className="flex-1 p-4">{children}</div>
    </div>
  );
}
