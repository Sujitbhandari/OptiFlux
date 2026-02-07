#include <OptiFlux.hpp>
#include <chrono>
#include <cstdint>
#include <iostream>

int main() {
  optiflux::ShmFlags shm(optiflux::ShmFlags::default_name);
  if (!shm.valid()) {
    std::cerr << "Failed to open shared memory. Run on Linux with /dev/shm available.\n";
    return 1;
  }

  optiflux::FlagNode* node = shm.flag_at(0);
  if (!node) {
    std::cerr << "Failed to get flag at index 0.\n";
    return 1;
  }

  node->set(true);

  const std::uint64_t iterations = 100'000'000u;
  volatile std::uint64_t sink = 0;

  auto start = std::chrono::high_resolution_clock::now();
  for (std::uint64_t i = 0; i < iterations; ++i) {
    if (node->is_enabled()) [[likely]] {
      sink += 1;
    }
  }
  auto end = std::chrono::high_resolution_clock::now();

  auto ns = std::chrono::duration_cast<std::chrono::nanoseconds>(end - start).count();
  double ns_per_op = static_cast<double>(ns) / static_cast<double>(iterations);
  double ops_per_sec = 1e9 / ns_per_op;

  std::cout << "OptiFlux Benchmark: Zero-Copy Shared Memory Mode\n";
  std::cout << "Latency per Op: " << ns_per_op << " ns\n";
  std::cout << "Throughput: " << ops_per_sec << " ops/sec\n";

  (void)sink;
  return 0;
}
