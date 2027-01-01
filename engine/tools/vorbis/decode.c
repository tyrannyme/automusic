#include <stdint.h>
#include <string.h>
#include <vorbis/vorbisfile.h>

struct reader { const uint8_t *next; size_t left; };

static size_t read_member(void *ptr, size_t size, size_t n, void *source) {
    struct reader *in = source;
    if (!size) return 0;
    if (n > in->left / size) n = in->left / size;
    memcpy(ptr, in->next, size*n);
    in->left -= size*n;
    in->next += size*n;
    return n;
}

#ifdef _WIN32
__declspec(dllexport)
#endif
int decode_vorbis(const uint8_t *data, size_t len, float *out, size_t cap,
                  uint64_t *info, size_t fields) {
    struct reader stream = {data, len};
    ov_callbacks callbacks = {read_member, NULL, NULL, NULL};
    OggVorbis_File file;
    if (fields < 3 || ov_open_callbacks(&stream, &file, NULL, 0, callbacks)) return 0;
    vorbis_info *format = ov_info(&file, -1);
    int ok = 0;
    if (format && (format->channels == 1 || format->channels == 2)) {
        size_t n = 0, channels = format->channels;
        info[0] = format->rate;
        info[1] = channels;
        float **samples;
        int part = 0;
        for (;;) {
            long count = ov_read_float(&file, &samples, 4096, &part);
            if (!count) { ok = n > 0; break; }
            if (part || count < 0 || (size_t)count > (cap-n)/channels) break;
            for (long i=0; i<count; ++i)
                for (size_t c=0; c<channels; ++c) out[n++] = samples[c][i];
        }
        info[2] = n/channels;
    }
    ov_clear(&file);
    return ok;
}
