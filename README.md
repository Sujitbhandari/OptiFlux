OptiFlux is a project demonstrating low-latency systems programming and full-stack interoperability: a C++20 shared-memory feature-flag library and a Next.js dashboard for visualization and control.

Architecture

The system has two parts that are designed to work together in production (e.g. a Linux host running the C++ core and a separate process or machine serving the dashboard). The core library is built for zero-copy, lock-free reads; the web app simulates the same concepts for development and demos.

Core (C++)

The core is a header-only C++20 library under `core/`. Feature flags live in POSIX shared memory (`shm_open` + `mmap`) so they can be toggled by another process (e.g. a control plane or the dashboard’s backend) without touching the hot path. Reads are single atomic loads with relaxed ordering; there are no locks. Flag nodes are aligned to cache-line boundaries (alignas(64)) to avoid false sharing between cores. The hot-path predicate is marked for inlining and uses [[likely]] so the compiler can optimize for the common case and improve branch prediction. Together this gives:

- Zero-copy: the trading process reads flags directly from shared memory; no IPC copy on read.
- Lock-free: only atomics, no mutexes.
- False sharing avoided: each flag node sits on its own cache line.
- Branch prediction: the enabled path is hinted as likely so the CPU can predict it.

Web dashboard

The `web/` app is a Next.js (App Router) dashboard with Tailwind and Recharts. It provides a trading-terminal style UI: dark background, green-on-black, monospace. It shows a live latency-style chart (simulated 40–50 ns with occasional spikes to ~150 ns) and a list of feature flags with toggles. Because the browser cannot access `/dev/shm` directly, the toggles are backed by React state; in a full setup they would drive an API that updates the shared-memory segment used by the C++ core.

Build and run

Core (Linux, with /dev/shm and POSIX shm):

    cd core
    mkdir build && cd build
    cmake ..
    make

Then run the benchmark:

    ./optiflux_bench

Web:

    cd web
    npm install
    npm run dev

Open http://localhost:3000 for the dashboard.

Project layout

    OptiFlux/
    core/
      include/OptiFlux.hpp   # Header-only library
      src/benchmark.cpp     # 100M read benchmark
      CMakeLists.txt
    web/
      app/
        layout.tsx
        page.tsx
        globals.css
      package.json
      tailwind.config.ts
      ...

The benchmark reports latency per read (nanoseconds) and throughput (ops/sec) and prints "OptiFlux Benchmark: Zero-Copy Shared Memory Mode".
