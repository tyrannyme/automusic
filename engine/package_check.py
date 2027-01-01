"""Try the packed app the way a new computer meets it.

python3 engine/package_check.py Automusic-x86_64.AppImage [REFERENCES]
python  engine/package_check.py windows/window.exe [REFERENCES]     on Windows
python3 engine/package_check.py Automusic.app/Contents/MacOS/window [REFERENCES]     on a Mac

Every part gets an empty home without recordings, a network or an encoder on
the path. Nothing is installed: the menu, the file types and the command stay
as they are. REFERENCES holds the approved mixes as NAME.ts.reference.
"""

from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time

APP = Path(sys.argv[1]).resolve()
os.environ.setdefault("AUTOMUSIC_WINDOW", str(APP))
import walk  # noqa: E402

WINDOWS = os.name == "nt"
DATA, CACHE = ("Local/Auto", "Local/automusic") if WINDOWS else (".local/share/Auto", ".cache/automusic")
if sys.platform == "darwin":
    DATA = "Library/Application Support/Auto"
REFERENCES = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else None
SONGS = {"air": "First Atmosphere", "powder-room": "Powder Room", "last-one-on-the-shelf": "Last One on the Shelf",
         "kitchen-floor": "Kitchen Floor", "crown-of-lead": "Crown of Lead"}


def start(home, *args, limit=100, **extra):
    runtime = home / "run"
    runtime.mkdir(mode=0o700, parents=True, exist_ok=True)
    env = {"HOME": str(home), "USER": "person", "LANG": "C.UTF-8", "PATH": "/usr/bin", "XDG_RUNTIME_DIR": str(runtime),
           "AUTO_TRIAL": "1", "ALSA_CONFIG_PATH": os.devnull, "https_proxy": "http://127.0.0.1:9"}
    if "VK_DRIVER_FILES" in os.environ:
        env["VK_DRIVER_FILES"] = os.environ["VK_DRIVER_FILES"]
    if WINDOWS:
        system = os.environ["SystemRoot"]
        env = {"SystemRoot": system, "SystemDrive": os.environ["SystemDrive"], "PATH": f"{system}\\System32;{system}", "https_proxy": env["https_proxy"]}
        for name, place in (("USERPROFILE", ""), ("LOCALAPPDATA", "Local"), ("APPDATA", "Roaming"), ("TEMP", "Temp"), ("TMP", "Temp")):
            env[name] = str(home / place)
            (home / place).mkdir(exist_ok=True)
    return subprocess.run([str(APP), *map(str, args)], cwd=home, env=env, capture_output=True, text=True, encoding="utf-8", timeout=limit, **extra)


def window(home, steps, path="", limit=100):
    script = home / "steps"
    script.write_text(steps.strip() + "\n", encoding="utf-8")
    result = start(home, path, "--script", script, limit=limit)
    frames = []
    for line in result.stderr.splitlines():
        if line.startswith("@frame "):
            frames.append((0, []))
        elif line.startswith("@") and frames:
            frames[-1][1].append(line)
    said = "\n".join(line for line in result.stderr.splitlines() if not line.startswith("@"))
    assert result.returncode == 0, f"{said}\n--- steps\n{steps}"
    return frames


def song(folder, name):
    home = folder / name
    home.mkdir()
    window(home, "size 1600 1000\nwait 200\nclose")
    library = home / DATA / "Automusic"
    path = library / f"{name}.ts"
    assert sorted(p.stem for p in library.glob("*.ts")) == sorted(SONGS)
    began = time.perf_counter()
    mixer = window(home, "size 1600 1000\npause 30000\nkey Space\nwait 200\nkey M\nwait 200\nprobe\nclose", path)[-1]
    took = time.perf_counter() - began
    mix = Path(f"{path}.listen1").read_bytes()[64:]
    if REFERENCES:
        reference = REFERENCES / f"{name}.ts.reference"
        data = reference.read_bytes()
        assert data[-len(mix):] == mix, f"{name} isn't the approved mix"
    at = walk.level(mixer, walk.LARGE)
    window(home, "size 1600 1000\npause 30000\nkey Ctrl E\nfile {0}/plain.wav\npause 30000\nwait 60\nsee Saved\nkey M\nwait 100\n{1}wait 200\n"
           "see Edited\nkey M\nkey Ctrl E\nfile {0}/balanced.wav\npause 30000\nwait 60\nsee Saved\nclose"
           .format(home, walk.drag(at, (at[0] - 60, at[1]))), path)
    plain, balanced = (home / "plain.wav").read_bytes(), (home / "balanced.wav").read_bytes()
    samples = plain[44:]
    assert len(plain) == len(balanced) and plain != balanced
    assert b"".join(samples[i + 1:i + 3] for i in range(0, 3 * 48000 * 2, 3)) == mix[:2 * 48000 * 2], "The export isn't what plays"
    assert not (home / CACHE).exists(), "Recordings were fetched"
    assert not (home / ".local/bin").exists() and not (home / ".local/share/applications").exists()
    return f"{SONGS[name]}: ready after {took:.1f} s, balanced and exported as WAV"


def film(folder, name):
    home = folder / name
    began = time.perf_counter()
    window(home, f"size 1600 1000\npause 30000\nclick {walk.AT_MENU}\nwait 60\ntap Export video\nwait 60\ntap Export video · 1080p…\n"
           f"file {home}/film.mp4\npause 400000\nwait 60\nsee Saved\nclose", home / DATA / f"Automusic/{name}.ts", 420)
    assert (home / "film.mp4").stat().st_size > 1000000
    assert sorted(p.name for p in home.glob("film*")) == ["film.mp4"], "The export left files behind"
    return f"{SONGS[name]}: filmed in {time.perf_counter() - began:.0f} s"


def agent(folder):
    """An agent writes, checks, renders and changes a song by command, then over MCP."""
    home = folder / "agent"
    home.mkdir()

    def run(*args, **extra):
        result = start(home, *args, **extra)
        assert result.returncode == 0, result.stderr
        return result.stdout
    assert "automusic create" in run("guide") and run("--version").strip()
    source = ('import { song } from "automusic"; const s = song("Bells", { bpm: 120, bars: 2 }); const bells = s.part("Chimes", "bell-synth");'
              ' bells.bar(1).note("C5", 2, 68); bells.bar(2).note("D5", 1, 72); export default s')
    run("create", "bells.ts", source)
    assert json.loads(run("check", "bells.ts"))["warnings"] == []
    take = Path(json.loads(run("render", "bells.ts", "--out", "take"))["take"])
    take = take if take.is_absolute() else home / take
    assert (take / "mix.wav").exists() and (take / "mix.mp3").exists(), list(take.iterdir())
    video = json.loads(run("video", "bells.ts", "bells.mp4"))
    assert video["frames"] > 300 and (home / "bells.mp4").exists()
    calls = [{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "check", "version": "1"}}},
             {"jsonrpc": "2.0", "method": "notifications/initialized"},
             {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
             {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "show", "arguments": {"args": ["bells.ts"]}}}]
    replies = [json.loads(line) for line in run("mcp", input="".join(json.dumps(c) + "\n" for c in calls)).splitlines()]
    assert len(replies[1]["result"]["tools"]) > 10 and "Bells" in json.dumps(replies[2])
    wrong = start(home, "render", "missing.ts")
    assert wrong.returncode == 1 and "missing.ts" in wrong.stderr
    return "An agent wrote, checked, rendered and filmed a song, and read it over MCP"


def main():
    folder = Path(tempfile.mkdtemp(prefix="package-"))
    failed = False
    # The songs run beside each other, then the films two at a time.
    with ThreadPoolExecutor(3) as pool, ThreadPoolExecutor(2) as films:
        jobs = [("agent", pool.submit(agent, folder))] + [(n, pool.submit(song, folder, n)) for n in SONGS]
        jobs += [(f"{n} film", films.submit(lambda n=n, made=made: made.exception() or film(folder, n))) for n, made in jobs[1:]]
        for name, job in jobs:
            try:
                said = job.result()
                if isinstance(said, BaseException):
                    said = f"{name} skipped"
                print(said, flush=True)
            except Exception as error:
                failed = True
                print(f"{name} FAILED\n{type(error).__name__}: {error}", flush=True)
    if failed:
        print(f"Kept {folder}")
    else:
        shutil.rmtree(folder)
    return failed


if __name__ == "__main__":
    sys.exit(main())
