#include <cstddef>
#include <cstdint>
#include <string>
#include <vector>
#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#else
#include <poll.h>
#include <unistd.h>
#ifdef __APPLE__
#include <fcntl.h>
#include <sys/event.h>
#else
#include <sys/inotify.h>
#endif
#endif

// Arm first, then check the exact revision so a post cannot fall in the gap.
// After any notification the caller rechecks the revision, ignoring other files.
extern "C" bool am_notice(const uint8_t *data, size_t size) {
    // NUL-separated next revisions, all in one directory.
    std::string paths(reinterpret_cast<const char*>(data), size);
    if (paths.empty()) return false;
    std::vector<const char*> names;
    for (size_t i = 0; i < size;) {
        names.push_back(paths.c_str() + i);
        auto end = paths.find(char(0), i);
        if (end == std::string::npos) break;
        i = end + 1;
    }
#ifdef _WIN32
    std::vector<std::wstring> files;
    for (auto name : names) {
        int n = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, name, -1, nullptr, 0);
        if (!n) return false;
        std::wstring path(n, 0);
        if (!MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, name, -1, &path[0], n))
            return false;
        files.push_back(path);
    }
    auto dir = files.front().substr(0, files.front().find_last_of(L"/\\") + 1);
    HANDLE h = FindFirstChangeNotificationW(dir.c_str(), FALSE,
        FILE_NOTIFY_CHANGE_FILE_NAME | FILE_NOTIFY_CHANGE_LAST_WRITE);
    if (h == INVALID_HANDLE_VALUE) return false;
    bool ok = false;
    for (auto& path : files) if (GetFileAttributesW(path.c_str()) != INVALID_FILE_ATTRIBUTES) { ok = true; break; }
    if (!ok) ok = WaitForSingleObject(h, INFINITE) == WAIT_OBJECT_0;
    FindCloseChangeNotification(h);
#else
    std::string file(names.front());
    auto dir = file.substr(0, file.rfind('/') + 1);
#ifdef __APPLE__
    int folder = open(dir.c_str(), O_EVTONLY | O_CLOEXEC);
    if (folder < 0) return false;
    int fd = kqueue();
    struct kevent event;
    EV_SET(&event, folder, EVFILT_VNODE, EV_ADD | EV_CLEAR, NOTE_WRITE | NOTE_DELETE, 0, nullptr);
    bool armed = fd >= 0 && kevent(fd, &event, 1, nullptr, 0, nullptr) == 0;
#else
    int fd = inotify_init1(IN_CLOEXEC);
    bool armed = fd >= 0 && inotify_add_watch(fd, dir.c_str(),
        IN_MOVED_TO | IN_CLOSE_WRITE | IN_DELETE_SELF) >= 0;
#endif
    pollfd p{fd, POLLIN, 0};
    bool ok = false;
    for (auto name : names) if (access(name, F_OK) == 0) { ok = true; break; }
    if (!ok) ok = armed && poll(&p, 1, -1) > 0;
    if (fd >= 0) close(fd);
#ifdef __APPLE__
    close(folder);
#endif
#endif
    return ok;
}
