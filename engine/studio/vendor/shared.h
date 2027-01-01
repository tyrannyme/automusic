#pragma once
#include <cstdint>
#include <string>
#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#else
#include <dlfcn.h>
#include <unistd.h>
#ifdef __APPLE__
#include <mach-o/dyld.h>
#include <cstdlib>
#endif
#endif

namespace {
struct SharedLibrary {
#ifdef _WIN32
    HMODULE lib = nullptr;
    void load(const char *base) {
        wchar_t path[32768];
        auto n = GetModuleFileNameW(nullptr, path, 32768);
        if (!n || n >= 32768) return;
        std::wstring file(path, n);
        file.resize(file.find_last_of(L"\\/") + 1);
        while (*base) file += *base++;
        lib = LoadLibraryW((file + L".dll").c_str());
    }
    template<class T> void bind(T &f, const char *key) {
        f = reinterpret_cast<T>(GetProcAddress(lib, key));
    }
#else
    void *lib = nullptr;
    void load(const char *base) {
        char path[4096];
#ifdef __APPLE__
        uint32_t size = sizeof path;
        if (_NSGetExecutablePath(path, &size)) return;
        char *resolved = realpath(path, nullptr);
        if (!resolved) return;
        std::string file(resolved);
        free(resolved);
        const char *suffix = ".dylib";
#else
        auto n = readlink("/proc/self/exe", path, sizeof path);
        if (n <= 0 || size_t(n) == sizeof path) return;
        std::string file(path, n);
        const char *suffix = ".so";
#endif
        file.resize(file.find_last_of('/') + 1);
        lib = dlopen((file + "lib" + base + suffix).c_str(), RTLD_LOCAL | RTLD_NOW);
    }
    template<class T> void bind(T &f, const char *key) {
        f = reinterpret_cast<T>(dlsym(lib, key));
    }
#endif
};

}
