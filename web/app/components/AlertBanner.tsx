"use client";

import { useEffect, useState } from "react";

export interface Alert {
  id: number;
  level: "warn" | "error" | "info";
  message: string;
  ttl?: number;
}

interface AlertBannerProps {
  alerts: Alert[];
  onDismiss: (id: number) => void;
}

const STYLES: Record<Alert["level"], { border: string; bg: string; text: string; icon: string }> = {
  error: {
    border: "border-terminal-red/60",
    bg: "bg-terminal-red/10",
    text: "text-terminal-red",
    icon: "✕",
  },
  warn: {
    border: "border-terminal-yellow/60",
    bg: "bg-terminal-yellow/10",
    text: "text-terminal-yellow",
    icon: "⚠",
  },
  info: {
    border: "border-terminal-green/40",
    bg: "bg-terminal-green/5",
    text: "text-terminal-green",
    icon: "ℹ",
  },
};

function AlertItem({ alert, onDismiss }: { alert: Alert; onDismiss: (id: number) => void }) {
  const [visible, setVisible] = useState(false);
  const s = STYLES[alert.level];

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (alert.ttl) {
      const t = setTimeout(() => onDismiss(alert.id), alert.ttl);
      return () => clearTimeout(t);
    }
  }, [alert.id, alert.ttl, onDismiss]);

  return (
    <div
      className={`flex items-center justify-between border rounded px-3 py-2 text-xs font-mono
        transition-all duration-300 ${s.border} ${s.bg}
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"}`}
    >
      <div className="flex items-center gap-2">
        <span className={`${s.text} font-bold`}>{s.icon}</span>
        <span className={s.text}>{alert.message}</span>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(alert.id)}
        className={`ml-4 ${s.text} opacity-60 hover:opacity-100 transition-opacity text-sm leading-none`}
        aria-label="Dismiss alert"
      >
        ×
      </button>
    </div>
  );
}

export function AlertBanner({ alerts, onDismiss }: AlertBannerProps) {
  if (!alerts.length) return null;
  return (
    <div className="space-y-1.5 mb-4">
      {alerts.map((a) => (
        <AlertItem key={a.id} alert={a} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
