#ifdef __clang__
#pragma clang fp contract(off)
#endif
#include <cstdint>

// SciPy 1.18.1 duccfft. Use its BSD-3-Clause option.
#define DUCC0_NO_LOWLEVEL_THREADING
#include "ducc0/infra/threading.cc"
#include "ducc0/infra/string_utils.cc"
#include "ducc0/fft/fft1d_impl.h"

extern "C" bool am_fft(float *x, size_t n, bool forward) noexcept {
    try {
        ducc0::detail_fft::pocketfft_r<float>(n).exec(x, forward ? 1.f : float(1./n), forward);
        return true;
    } catch (...) { return false; }
}

// NumPy 2.5.5 uses pocketfft for the double-precision room EQ.
#define POCKETFFT_NO_MULTITHREADING
#include "vendor/pocketfft_hdronly.h"

extern "C" bool am_fft64(double *x, size_t n, bool forward) noexcept {
    try {
        pocketfft::detail::pocketfft_r<double>(n).exec(x, forward ? 1. : 1./n, forward);
        return true;
    } catch (...) { return false; }
}

// NumPy evaluates complex exp with the system math library. A one-ulp
// phase difference here can flip a float tap after the inverse transform.
extern "C" void am_spectrum_exp(double *x, size_t n) noexcept {
    if (!n) return;
    x[0] = std::exp(x[0]);
    for (size_t i = 1; i + 1 < n; i += 2) {
        const double r = std::exp(x[i]), phase = x[i+1];
        x[i] = r * std::cos(phase);
        x[i+1] = r * std::sin(phase);
    }
    if (n % 2 == 0) x[n-1] = std::exp(x[n-1]);
}
