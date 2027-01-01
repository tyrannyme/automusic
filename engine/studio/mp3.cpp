// The separately installed mpg123 library is LGPL 2.1. See tools/decoder.
// Resolve only the copy beside the executable, never the caller's directory.
#include "vendor/shared.h"

namespace {
struct Vorbis : SharedLibrary {
    int (*decode)(const uint8_t *, size_t, float *, size_t, uint64_t *, size_t) = nullptr;
    Vorbis() {
        load("recordings");
        if (lib) bind(decode, "decode_vorbis");
    }
};

struct Decoder : SharedLibrary {
    int (*init)();
    void *(*create)(const char *, int *);
    void (*destroy)(void *);
    int (*param)(void *, int, long, double);
    int (*none)(void *);
    int (*format)(void *, long, int, int);
    int (*open_feed)(void *);
    int (*feed)(void *, const uint8_t *, size_t);
    int (*read)(void *, void *, size_t, size_t *);
    int (*info)(void *, long *, int *, int *);
    bool ready = false;
    Decoder() {
        load("mpg123");
        if (!lib) return;
        bind(init, "mpg123_init");
        bind(create, "mpg123_new");
        bind(destroy, "mpg123_delete");
        bind(param, "mpg123_param2");
        bind(none, "mpg123_format_none");
        bind(format, "mpg123_format2");
        bind(open_feed, "mpg123_open_feed");
        bind(feed, "mpg123_feed");
        bind(read, "mpg123_read");
        bind(info, "mpg123_getformat");
        ready = init && create && destroy && param && none && format && open_feed
             && feed && read && info && init() == 0;
    }
};
}

extern "C" int am_mp3(const uint8_t *data, size_t n, float *pcm, size_t samples,
                     uint64_t *meta, size_t fields) noexcept {
    try {
        static const Decoder api;
        if (!api.ready || fields < 3) return -1;
        void *h = api.create("x86-64", nullptr);
        if (!h) return -1;
        int result = 0;
        constexpr int Float32 = 0x200, Both = 3, NewFormat = -11, NeedMore = -10, Done = -12;
        if (!api.param(h, 2, 0x20, 0.) && !api.none(h) && !api.format(h, 0, Both, Float32)
            && !api.open_feed(h) && !api.feed(h, data, n)) {
            size_t bytes = 0;
            int rc = api.read(h, pcm, samples*sizeof(float), &bytes);
            long rate = 0;
            int channels = 0, encoding = 0;
            if (rc == NewFormat && bytes == 0 && !api.info(h, &rate, &channels, &encoding)
                && encoding == Float32 && (channels == 1 || channels == 2) && rate > 0) {
                rc = api.read(h, pcm, samples*sizeof(float), &bytes);
                if ((rc == NeedMore || rc == Done) && bytes > 0 && bytes%(channels*4) == 0) {
                    meta[0] = rate;
                    meta[1] = channels;
                    meta[2] = bytes/(channels*4);
                    result = 1;
                }
            }
        }
        api.destroy(h);
        return result;
    } catch (...) { return 0; }
}

extern "C" int am_vorbis(const uint8_t *data, size_t n, float *pcm, size_t samples,
                        uint64_t *meta, size_t fields) noexcept {
    try {
        static const Vorbis api;
        return api.decode ? api.decode(data, n, pcm, samples, meta, fields) : -1;
    } catch (...) { return 0; }
}
