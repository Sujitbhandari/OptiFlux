# OptiFlux

**OptiFlux** is a low-latency systems project combining a **C++20 shared-memory feature-flag library** with a **Next.js trading-terminal dashboard** for real-time visualization and control.

---

## Features

### Dashboard (v2.0)

| Feature | Description |
|---|---|
| **KPI Strip** | Four live cards: current latency, throughput (M ops/s), active flags, spike count |
| **Latency Chart** | Streaming area chart with P50 / P95 / P99 percentile stats and reference lines |
| **Throughput Chart** | Bar chart of flag-read ops/sec updated every 500 ms |
| **System Resources** | Live CPU per-core, memory RSS, SHM usage, cache-hit rate, IPC call rate with animated progress bars |
| **Flag Control** | 6 feature flags with category badges, descriptions, keyboard shortcuts, toggle counts, and last-changed time |
| **Activity Log** | Auto-scrolling INFO / WARN / ERROR / DEBUG log feed |
| **Alert Banners** | Dismissible, auto-expiring alerts for latency spikes and connection degradation |
| **Connection Status** | Simulated heartbeat with pulse indicator and brief "warning" transitions |
| **Keyboard Shortcuts** | Press `1`–`6` to toggle flags; press `?` to show the shortcut overlay |
| **CRT Aesthetics** | Scanline overlay, radial vignette, green text glow, panel hover glow, terminal flicker |

### C++ Core

- **Zero-copy** — trading process reads flags directly from POSIX shared memory (`/dev/shm`)
- **Lock-free** — single relaxed atomic load per read, no mutexes
- **Cache-line aligned** — `alignas(64)` on every `FlagNode` to prevent false sharing
- **Branch prediction** — hot path annotated with `[[likely]]`
- **Benchmark** — 100 M iterations; reports ns/op and ops/sec

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Next.js Dashboard (web/)                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ KpiStrip │ │  Latency │ │Throughput│ │  Flag Control│  │
│  │          │ │  Chart   │ │  Chart   │ │  + Shortcuts │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ SystemMetrics · ActivityLog · AlertBanner · Footer   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
          ↕ REST / WebSocket (future)
┌──────────────────────────────────┐
│  C++ Core (core/)                │
│  OptiFlux.hpp — FlagNode, ShmFlags│
│  /dev/shm/optiflux  (64 KiB)    │
│  optiflux_bench — 100M reads     │
└──────────────────────────────────┘
```

---

## Quick Start

### Web Dashboard

```bash
cd web
npm install
npm run dev
# Open http://localhost:3000
```

### C++ Benchmark (Linux with POSIX SHM)

```bash
cd core
mkdir build && cd build
cmake ..
make
./optiflux_bench
```

Sample output:

```
OptiFlux Benchmark: Zero-Copy Shared Memory Mode
Iterations : 100,000,000
Total time : 4213 ms
Latency    : 4.2 ns / op
Throughput : 237,368,421 ops/sec
```

---

## Project Layout

```
OptiFlux/
├── core/
│   ├── include/OptiFlux.hpp     # Header-only library
│   ├── src/benchmark.cpp        # 100M read benchmark
│   └── CMakeLists.txt
└── web/
    └── app/
        ├── components/
        │   ├── ActivityLog.tsx
        │   ├── AlertBanner.tsx
        │   ├── FlagControl.tsx
        │   ├── Footer.tsx
        │   ├── Header.tsx
        │   ├── KpiStrip.tsx
        │   ├── LatencyChart.tsx
        │   ├── MetricBadge.tsx
        │   ├── PanelCard.tsx
        │   ├── StatusDot.tsx
        │   ├── SystemMetrics.tsx
        │   └── ThroughputChart.tsx
        ├── hooks/
        │   └── useKeyboardShortcuts.ts
        ├── globals.css
        ├── layout.tsx
        └── page.tsx
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Web | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS 3, JetBrains Mono |
| Charts | Recharts (AreaChart, BarChart) |
| Native | C++20, CMake, POSIX SHM, pthread |

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `1` | Toggle ALGO_STRATEGY_B |
| `2` | Toggle MARKET_MAKER_MODE |
| `3` | Toggle COLD_PATH_ENABLED |
| `4` | Toggle TAPE_AGGREGATION |
| `5` | Toggle RISK_GUARD |
| `6` | Toggle ORDER_THROTTLE |
| `?` | Show / hide shortcut overlay |
