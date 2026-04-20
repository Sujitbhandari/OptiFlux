"use client";

import { useEffect, useRef } from "react";

export interface LogEntry {
  id: number;
  ts: string;
  level: "INFO" | "WARN" | "ERROR" | "DEBUG";
  message: string;
}

const LEVEL_STYLES: Record<LogEntry["level"], string> = {
  INFO: "text-terminal-green",
  WARN: "text-terminal-yellow",
  ERROR: "text-terminal-red",
  DEBUG: "text-terminal-dim",
};

const LEVEL_BG: Record<LogEntry["level"], string> = {
  INFO: "bg-terminal-green/10 border-terminal-green/20",
  WARN: "bg-terminal-yellow/10 border-terminal-yellow/20",
  ERROR: "bg-terminal-red/10 border-terminal-red/20",
  DEBUG: "bg-transparent border-transparent",
};

interface ActivityLogProps {
  entries: LogEntry[];
  maxVisible?: number;
}

export function ActivityLog({ entries, maxVisible = 50 }: ActivityLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  const visible = entries.slice(-maxVisible);

  return (
    <div className="h-48 overflow-y-auto scrollbar-thin space-y-0.5 text-[11px] font-mono">
      {visible.map((entry) => (
        <div
          key={entry.id}
          className={`flex items-start gap-2 px-2 py-1 rounded border ${LEVEL_BG[entry.level]}`}
        >
          <span className="text-terminal-dim shrink-0 tabular-nums">{entry.ts}</span>
          <span className={`shrink-0 w-12 ${LEVEL_STYLES[entry.level]} uppercase font-bold`}>
            {entry.level}
          </span>
          <span className="text-terminal-green break-all leading-tight">{entry.message}</span>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
