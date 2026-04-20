"use client";

import { StatusDot } from "./StatusDot";

interface FooterProps {
  spikeCount: number;
  flagsEnabled: number;
  totalFlags: number;
  connectionStatus: "online" | "offline" | "warning";
}

export function Footer({ spikeCount, flagsEnabled, totalFlags, connectionStatus }: FooterProps) {
  return (
    <footer className="mt-6 pt-3 border-t border-terminal-border">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono text-terminal-dim">
        <div className="flex items-center gap-4">
          <StatusDot status={connectionStatus} pulse={connectionStatus === "online"} />
          <span>Kernel: Linux 6.8.0</span>
          <span>SHM: /dev/shm/optiflux</span>
          <span>ISA: AVX-512</span>
        </div>
        <div className="flex items-center gap-4">
          <span>
            Flags:{" "}
            <span className="text-terminal-green">
              {flagsEnabled}/{totalFlags}
            </span>{" "}
            active
          </span>
          {spikeCount > 0 && (
            <span className="text-terminal-yellow">
              ⚠ {spikeCount} spike{spikeCount !== 1 ? "s" : ""} detected
            </span>
          )}
          <span className="text-terminal-dim opacity-50">
            OptiFlux v2.0 · © {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  );
}
