#pragma once

#include <atomic>
#include <cstddef>
#include <cstring>
#include <fcntl.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <unistd.h>

namespace optiflux {

struct FlagNode {
  alignas(64) std::atomic<bool> value{false};
  char padding[64 - sizeof(std::atomic<bool>)];

  __attribute__((always_inline)) bool is_enabled() const {
    if (value.load(std::memory_order_relaxed)) [[likely]] {
      return true;
    }
    return false;
  }

  void set(bool v) { value.store(v, std::memory_order_relaxed); }
};

class ShmFlags {
public:
  static constexpr const char* default_name = "/optiflux";
  static constexpr std::size_t segment_size = 4096;

  explicit ShmFlags(const char* name = default_name) : name_(name), fd_(-1), base_(nullptr) {
    fd_ = shm_open(name_, O_CREAT | O_RDWR, 0666);
    if (fd_ < 0) return;
    if (ftruncate(fd_, segment_size) < 0) {
      close(fd_);
      fd_ = -1;
      return;
    }
    void* p = mmap(nullptr, segment_size, PROT_READ | PROT_WRITE, MAP_SHARED, fd_, 0);
    if (p == MAP_FAILED) {
      close(fd_);
      fd_ = -1;
      return;
    }
    base_ = static_cast<std::byte*>(p);
    std::memset(base_, 0, segment_size);
  }

  ~ShmFlags() {
    if (base_) munmap(base_, segment_size);
    if (fd_ >= 0) close(fd_);
  }

  ShmFlags(const ShmFlags&) = delete;
  ShmFlags& operator=(const ShmFlags&) = delete;

  FlagNode* flag_at(std::size_t index) {
    if (!base_ || index * sizeof(FlagNode) >= segment_size) return nullptr;
    return reinterpret_cast<FlagNode*>(base_ + index * sizeof(FlagNode));
  }

  const FlagNode* flag_at(std::size_t index) const {
    if (!base_ || index * sizeof(FlagNode) >= segment_size) return nullptr;
    return reinterpret_cast<const FlagNode*>(base_ + index * sizeof(FlagNode));
  }

  bool valid() const { return base_ != nullptr; }

private:
  const char* name_;
  int fd_;
  std::byte* base_;
};

} // namespace optiflux
