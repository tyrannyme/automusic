// Thin ABI bridge to the XZ decoder. See tools/network for pins.
#include "vendor/shared.h"
namespace {
struct Xz : SharedLibrary {
    int (*read)(uint64_t *, uint32_t, const void *, const uint8_t *, size_t *, size_t,
                uint8_t *, size_t *, size_t) = nullptr;
    Xz() {
        load("lzma");
        if (lib) bind(read, "lzma_stream_buffer_decode");
    }
};
}

extern "C" bool am_unpack(const uint8_t *src, size_t length, uint8_t *dst, size_t size) noexcept {
    try {
        static const Xz xz;
        uint64_t limit = 256u << 20;
        size_t at = 0, used = 0;
        return xz.read && xz.read(&limit,0,nullptr,src,&at,length,dst,&used,size) == 0
            && used == size && at == length;
    } catch (...) { return false; }
}
