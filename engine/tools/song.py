"""Turn one checked reference render into a self-contained playback folder."""

import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np


def encode(path, pcm):
    mono = np.array_equal(pcm[:, 0], pcm[:, 1])
    data = pcm[:, :1] if mono else pcm
    command = ["ffmpeg", "-nostdin", "-v", "error"]
    subprocess.run(
        command + ["-f", "s16le", "-ar", "48000", "-ac", "1" if mono else "2",
                   "-i", "-", "-map_metadata", "-1", "-c:a", "flac", "-compression_level", "12", path],
        input=data.tobytes(), check=True,
    )
    decoded = subprocess.check_output(command + ["-i", path, "-f", "s16le", "-"])
    if decoded != data.tobytes():
        raise ValueError(f"FLAC changed samples in {Path(path).name}")


def pack(score):
    prefix = Path(f"{score}.layers1")
    index = json.loads(prefix.read_text(encoding="utf-8"))
    stamp = index["stamp"].encode("ascii")

    def read(name):
        with Path(name).open("rb") as f:
            if f.read(64) != stamp:
                raise ValueError(f"Wrong revision in {name}")
        return np.memmap(name, dtype="<i2", mode="r", offset=64).reshape(-1, 2)

    exact = read(f"{score}.listen1")
    index["digest"] = hashlib.sha256(exact).hexdigest()
    total = np.zeros(exact.shape, dtype=np.float64)
    encode(f"{score}.start.flac", exact[:192000])
    for i, part in enumerate(index["parts"]):
        track = read(f"{prefix}.{i}.listen1")
        if track.shape != exact.shape:
            raise ValueError(f"Unexpected frame count for part {i}")
        if np.any(track[:192000]):
            encode(f"{prefix}.{i}.start.flac", track[:192000])
        active = np.any(track, axis=1)
        first = int(active.argmax()) if active.any() else 0
        end = len(track) - int(active[::-1].argmax()) if active.any() else 0
        part.update(first=first, count=end-first)
        if end:
            encode(f"{prefix}.{i}.flac", track[first:end])
        if part.get("audible", True):
            total += track.astype(np.float64)*float(np.float32(part["scale"]))

    # Keep every part lossless. Rounding individual 16-bit instruments before
    # adding them differs slightly from rounding once on the finished bus.
    rounded = np.trunc(total).astype(np.int32)
    remainder = exact.astype(np.int32)-rounded
    if np.max(np.abs(remainder)) > len(index["parts"])+2:
        raise ValueError("Parts disagree with reference")
    encode(f"{score}.rounding.flac", remainder.astype("<i2"))
    np.testing.assert_array_equal(rounded+remainder, exact)
    Path(f"{score}.full-layers1").write_text(json.dumps(index), encoding="utf-8")
    Path(f"{score}.flac-stamp").write_bytes(stamp)


if __name__ == "__main__":
    pack(Path(sys.argv[1]))
