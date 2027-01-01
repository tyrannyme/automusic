"""Check the exported picture against the renderer and AAC against the exact mix."""

import json
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from scipy.signal import correlate, correlation_lags

ROOT = Path(__file__).resolve().parent
APP = Path(os.environ["AUTOMUSIC_WINDOW"]).resolve()
CLI = Path(os.environ.get("AUTOMUSIC_CLI", APP)).resolve()
FFMPEG = os.environ.get("AUTOMUSIC_FFMPEG", "ffmpeg")


def decode(movie, *options):
    return subprocess.check_output([FFMPEG, "-nostdin", "-v", "error", "-i", movie, *options, "-"])


def verify(movie, reference, large=False):
    streams = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie]
    ))["streams"]
    v, = [s for s in streams if s["codec_type"] == "video"]
    a, = [s for s in streams if s["codec_type"] == "audio"]
    assert (v["codec_name"], v["avg_frame_rate"], v["pix_fmt"]) == ("h264", "60/1", "yuv420p")
    assert (v["width"], v["height"]) == ((3840, 2160) if large else (1920, 1080))
    assert (a["codec_name"], a["sample_rate"], a["channels"]) == ("aac", "48000", 2)
    assert abs(float(a["start_time"]) - float(v["start_time"])) < 1 / 48000
    assert int(v["nb_frames"]) == (len(reference) + 799) // 800
    assert abs(float(a["duration"]) - len(reference) / 48000) < 1 / 60
    audio = np.frombuffer(decode(movie, "-vn", "-f", "f32le"), "<f4").reshape(-1, 2)
    assert len(audio) >= len(reference) - 800
    # Use the strongest second in each third so a quiet opening or decay
    # cannot make an arbitrary lag look like a valid alignment.
    blocks = np.arange(0, len(reference) - 47999, 12000)
    energy = np.array([np.mean(reference[i:i+48000] ** 2) for i in blocks])
    audible = np.flatnonzero(energy > energy.max() * 1e-4)
    assert len(audible) >= 3
    for section in np.array_split(audible, 3):
        start = blocks[section[energy[section].argmax()]]
        x = reference[start:start+48000].mean(axis=1)
        y = audio[start:start+48000].mean(axis=1)
        c = correlate(y, x, method="fft")
        lag = correlation_lags(len(y), len(x))[np.argmax(c)]
        similarity = c.max() / np.sqrt((x @ x) * (y @ y))
        print(f"{start/48000:.1f}s, {lag} samples offset, correlation {similarity:.4f}")
        assert abs(lag) < 800 and similarity > 0.93
    return v


def picture(movie, frame, rgba, width, height):
    rgb = decode(movie, "-vf", f"select=eq(n\\,{frame})", "-frames:v", "1",
                 "-pix_fmt", "rgb24", "-f", "rawvideo")
    actual = np.frombuffer(rgb, np.uint8).reshape(height, width, 3)
    expected = np.memmap(rgba, dtype=np.uint8, mode="r", shape=(height, width, 4))[:, :, :3]
    # Compare luma separately from the chroma subsampling of a portable MP4.
    weights = np.array([0.2126, 0.7152, 0.0722], np.float32)
    diff = actual @ weights - expected @ weights
    print(f"frame {frame}, mean luma drift {diff.mean():.2f}, mean error {abs(diff).mean():.2f}")
    assert abs(diff.mean()) < 3 and abs(diff).mean() < 8


def check(folder):
    score = folder / "test.json"
    score.write_bytes((ROOT / "cases/chimes.json").read_bytes())
    subprocess.run([APP, "--prepare", score], check=True)
    samples = np.fromfile(f"{score}.listen1", "<i2", offset=64).reshape(-1, 2) / 32768.0
    video = folder / "test lights.mp4"
    cmd = [CLI, "video", score, video]
    result = json.loads(subprocess.check_output(cmd))
    assert Path(result["file"]) == video
    assert result["cached"] is True
    info = verify(video, samples)
    still = folder / "frame.rgba"
    frame = json.loads(subprocess.check_output([APP, "--check-video", score, still, "1080p"]))
    picture(video, frame["frame"], still, info["width"], info["height"])
    original = video.read_bytes()
    assert subprocess.run(cmd, capture_output=True).returncode != 0
    assert video.read_bytes() == original

    # A previous full mix is still beside the score. Moving the first
    # fader must invalidate it even before closing or saving the project.
    changed = folder / "changed.mp4"
    steps = folder / "steps"
    steps.write_text(f"""size 960 600
key M
click 630 242
pause 8000
key Esc
key Ctrl K
type 1080p
key Enter
file {changed}
pause 120000
close
""", encoding="utf-8")
    env = dict(os.environ, AUTOMUSIC_TIMING="1", ALSA_CONFIG_PATH=os.devnull)
    for key in ("DISPLAY", "WAYLAND_DISPLAY"):
        env.pop(key, None)
    run = subprocess.run([APP, score, "--script", steps], cwd=folder, env=env,
                         check=True, capture_output=True, text=True, timeout=150)
    assert '"cached":false' in run.stderr, run.stderr
    expected = json.loads(score.read_text(encoding="utf-8"))
    expected["parts"][0]["gain"] = -18.4
    altered = folder / "altered.json"
    altered.write_text(json.dumps(expected), encoding="utf-8")
    subprocess.run([APP, "--prepare", altered], check=True)
    after = np.fromfile(f"{altered}.listen1", "<i2", offset=64).reshape(-1, 2) / 32768.0
    assert not np.array_equal(after, samples)
    verify(changed, after)
    audio = np.frombuffer(decode(changed, "-vn", "-f", "f32le"), "<f4").reshape(-1, 2)[:len(after)]
    assert np.linalg.norm(audio-after) < np.linalg.norm(audio-samples) / 4

    # Missing provenance must never make a stale recording eligible.
    lights = Path(f"{altered}.lights1")
    shape = json.loads(lights.read_text(encoding="utf-8"))
    shape.pop("renderer")
    lights.write_text(json.dumps(shape), encoding="utf-8")
    cold = json.loads(subprocess.check_output([CLI, "video", altered, folder / "cold.mp4"]))
    assert cold["cached"] is False


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        check(Path(folder))
