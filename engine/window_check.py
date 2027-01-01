"""Drive the real GPU and window off screen with the engine's synthetic fixture."""

import json
import os
import struct
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
APP = Path(os.environ["AUTOMUSIC_WINDOW"]).resolve()
CLI = Path(os.environ.get("AUTOMUSIC_CLI", APP)).resolve()


def check(tmp):
    original = (ROOT / "cases/chimes.json").read_bytes()
    score = tmp / "one.json"
    score.write_bytes(original)
    other = tmp / "two.json"
    second = json.loads(original)
    second["parts"][0]["gain"] = -12
    other.write_text(json.dumps(second), encoding="utf-8")
    steps = tmp / "steps"
    env = dict(os.environ, ALSA_CONFIG_PATH=os.devnull)
    for key in ("DISPLAY", "WAYLAND_DISPLAY"):
        env.pop(key, None)

    def window(path, actions, *args):
        # A song opens while a worker mixes it. Start from a finished one.
        size, rest = actions.split("\n", 1)
        if path and Path(path).is_file():
            size += "\npause 20000"
        steps.write_text(f"{size}\n{rest}", encoding="utf-8")
        subprocess.run(
            [APP, path, *args, "--script", steps], cwd=tmp, env=env, check=True, timeout=60
        )

    def picture(name, w=1600, h=1000):
        data = (tmp / name).read_bytes()
        assert data[:8] == b"\x89PNG\r\n\x1a\n"
        assert struct.unpack(">II", data[16:24]) == (w, h)
        return data

    def review():
        return json.loads(subprocess.check_output([CLI, "show", score]))["review"]

    source = subprocess.check_output([CLI, "guide", "writing"], text=True).split("```ts\n")[1].split("```")[0]
    script = tmp / "song.ts"
    script.write_text(source, encoding="utf-8")
    window(script, "size 960 600\nshot song.png\n")
    picture("song.png", 960, 600)

    # Separate press and release frames reproduce a menu opening beneath
    # the pointer, including a brief slip into the first row.
    menus = tmp / "menus.json"
    menus.write_text(json.dumps(dict(second, sections=[[0, "Start"], [3, "Chorus"]])), encoding="utf-8")
    window(menus, """size 1600 1000
move 53 20
press
wait 100
move 53 49
release
see Save score as…
key Esc
move 83 87
press
wait 100
move 83 119
release
see Chorus
key Esc
move 1508 83
press
wait 80
release
see Add remark
key Esc
click 130 440
move 470 71
press
wait 90
move 470 108
release
see Concert Cellos – Concert Double Bass
move 520 121
press
wait 90
release
see Concert Cellos
key Esc
key Esc
key Esc
key R
move 913 554
press
wait 80
move 913 579
release
see Whole piece
key Esc
move 1092 554
press
wait 80
release
see Bell Synth 2
key Esc
key Esc
size 960 600
move 53 20
press
wait 100
release
see Edit
move 96 359
press
wait 96
release
see Edit notes
key Esc
move 96 390
press
wait 96
release
see Sections
""")
    menus.unlink()

    # Sample just beside the needle, excluding the white line itself.
    # Each note has a bright core while playing and none beyond its end.
    lights = json.loads(original)
    lights["tempo"] = [[0, 500000]]
    lights["parts"] = lights["parts"][:1]
    lights["parts"][0]["notes"] = [[0, 65, 1, 86], [2, 55, 1, 86]]
    probe = tmp / "lights.json"
    probe.write_text(json.dumps(lights), encoding="utf-8")
    window(
        probe,
        "size 1600 1000\nkey Space\nwait 304\nshot light0.png\nwait 224\nshot light1.png\n"
        "wait 768\nshot light2.png\nwait 240\nshot light3.png\n",
    )
    strip = subprocess.check_output(
        [
            "ffmpeg", "-v", "error", "-i", tmp / "light%d.png",
            "-vf", "format=rgb24,crop=2:550:798:150", "-f", "rawvideo", "-",
        ]
    )
    stride = 2 * 550 * 3
    assert len(strip) == 4 * stride
    for frame in range(4):
        start = frame * stride
        core = max(min(strip[i : i + 3]) for i in range(start, start + stride, 3))
        assert (core > 180) == (frame % 2 == 0), (frame, core)

    # Pause keeps the exact frame. Home brings the first note to the needle.
    window(
        probe,
        """size 1600 1000
key Space
wait 304
key Space
shot still.png
wait 1328
shot frozen.png
key Home
move 800 333
press right
wait 95
move 806 334
release right
see Only this part
key Esc
click 800 333
type Make this quieter
key Enter
wait 32
""",
    )
    assert picture("still.png") == picture("frozen.png")
    initial = json.loads(Path(f"{probe}.review.1").read_text(encoding="utf-8"))
    assert initial["remarks"][0]["targets"] == [{"part": 1, "beat": 0, "key": 65}]
    subprocess.run([CLI, "wait", probe, tmp / "context"], check=True, capture_output=True)
    window(probe, "size 1600 1000\nwait 80\nsee Working…\n")
    draft = tmp / "change.json"
    original_bytes = probe.read_bytes()
    lights["parts"][0]["notes"][0][3] = 58
    draft.write_text(json.dumps(lights), encoding="utf-8")
    subprocess.run(
        [CLI, "answer", probe, "1", draft, tmp / "pair", "Quieter."],
        check=True, capture_output=True,
    )
    window(probe, "size 1600 1000\nsee Keep\nkey C\nwait 240\nkey C\nwait 240\ntap Keep\nwait 160\n")
    assert probe.read_bytes() == draft.read_bytes()
    window(probe, "size 1600 1000\nwait 48\nkey Ctrl Z\nwait 160\n")
    assert probe.read_bytes() == original_bytes

    # A second target keeps keyboard focus. Ctrl Enter in the paper sends
    # the words and cannot approve the score.
    window(probe, "size 1600 1000\nclick 1067 425\ntype Both\nclick 800 333\nkey Ctrl Enter\n")
    sent = json.loads(subprocess.check_output([CLI, "show", probe]))["review"]
    assert not sent["approved"] and len(sent["remarks"][-1]["targets"]) == 2

    # A cached gallery click must paint without waiting for a full mix.
    # Include the cost of saving the second 1600 x 1000 PNG in the budget.
    shelf = tmp / "shelf"
    shelf.mkdir()
    item = shelf / "score.json"
    item.write_bytes(original)
    window(shelf, "size 1600 1000\nclick 522 300\npause 8000\n")
    audio = shelf / "score.json.listen1"
    shape = shelf / "score.json.lights1"
    stamp = audio.read_bytes()[:64]
    assert json.loads(shape.read_bytes())["stamp"].encode() == stamp
    saved = audio.stat().st_mtime_ns
    window(
        shelf,
        "size 1600 1000\nshot shelf.png\nclick 522 300\nshot opened.png\nwait 180\n",
    )
    assert picture("shelf.png") != picture("opened.png")
    elapsed = (tmp / "opened.png").stat().st_mtime_ns - (tmp / "shelf.png").stat().st_mtime_ns
    assert elapsed < 250_000_000, f"Gallery click took {elapsed / 1e6:.0f} ms"
    assert audio.stat().st_mtime_ns == saved
    item.write_text(json.dumps(second), encoding="utf-8")
    window(shelf, "size 1600 1000\nclick 522 300\npause 8000\n")
    assert audio.read_bytes()[:64] != stamp

    # Identically sized titles keep the next arrow stationary during a burst.
    burst = tmp / "burst"
    burst.mkdir()
    for index in range(5):
        piece = dict(second, title=f"Test {index}")
        path = burst / f"{index}.json"
        path.write_text(json.dumps(piece), encoding="utf-8")
        os.utime(path, (100 - index, 100 - index))
    window(
        burst,
        "size 1600 1000\nclick 522 300\n" + "click 908 22\n" * 4
        + "pause 8000\nsee Test 4\n",
    )
    rendered = [f.name for f in burst.glob("*.listen1")]
    assert rendered == ["4.json.listen1"], rendered

    window(
        shelf,
        "size 1600 1000\nclick 522 300\nwait 180\nback\nwait 80\ngone Say what to change\n"
        "forward\nwait 80\nsee Say what to change\n",
    )

    # A piece owns its panels, even when the title bar handles navigation.
    window(
        burst,
        """size 1600 1000
click 522 300
key M
see Restore recording
click 119 22
gone Restore recording
see New piece
shot returned.png
forward
gone Restore recording
key M
key Esc
gone Restore recording
click 130 440
see All parts
click 119 22
gone Strength
forward
gone Strength
key M
key Ctrl K
type Test 3
key Enter
wait 200
see Test 3
gone Restore recording
""",
    )

    window(burst, "size 960 600\nmove 380 298\nwheel 2600\nwait 400\nclick 525 425\nwait 240\nsee Test 4\n")

    # Editing a remark must not approve it. Reopening it after a render
    # restores the original anchor even when the playhead has moved.
    probe = tmp / "draft.json"
    probe.write_bytes(original)
    window(
        probe,
        """size 1600 1000
key R
type Keep the opening
key Esc
key L
key L
move 200 872
press
move 420 872
move 790 872
release
key R
click 1114 584
move 300 872
press right
wait 90
release right
key R
type After drag
click 1114 584
""",
    )
    result = json.loads(subprocess.check_output([CLI, "show", probe]))["review"]
    assert result["revision"] == 2 and not result["approved"]
    # Going somewhere else in the song is no change to it, and a right press goes nowhere.
    assert not Path(f"{probe}.work").exists()
    draft, moved = result["remarks"]
    assert draft["text"].strip() == "Keep the opening" and draft["start"] == 0
    assert moved["start"] > 2

    window(
        score,
        """size 1600 1000
click 130 440
click 102 113
click 902 433
shot added.png
key Ctrl Z
shot undone.png
key Ctrl Shift Z
shot redone.png
key Ctrl Z
click 1546 113
key R
type Leave space here
click 1114 584
key Ctrl Enter
shot approved.png
size 960 600
shot compact.png
""",
    )
    assert picture("added.png") != picture("undone.png")
    assert picture("redone.png") != picture("undone.png")
    picture("approved.png")
    picture("compact.png", 960, 600)
    before = review()
    assert before["approved"] and before["remarks"][0]["text"] == "Leave space here"
    subprocess.run([CLI, "reply", score, "1", "Done"], check=True, capture_output=True)
    after = review()
    assert after["approved"] and after["remarks"][0]["reply"] == "Done"
    assert score.read_bytes() == original
    window(
        score,
        """size 1600 1000
key Space
wait 300
key B
shot b.png
key A
shot a.png
key L
click 1356 772
wait 2400
shot loop.png
""",
        "--compare",
        other,
    )
    assert picture("a.png") != picture("b.png")
    picture("loop.png")
    score.write_bytes(other.read_bytes())
    assert not review()["approved"]
    # Exercise different faders on different rows. Check the saved mix,
    # since a changed screenshot alone can be just hover or focus.
    mixed = tmp / "mixed.json"
    restored = tmp / "restored.json"
    window(
        other,
        f"""size 960 600
key M
click 630 242
pause 8000
click 787 288
pause 8000
click 836 242
pause 8000
click 872 288
pause 8000
key Ctrl S
file {mixed}
wait 96
click 495 171
pause 8000
key Ctrl S
file {restored}
wait 96
""",
    )

    def balances(path):
        return [
            (p.get("gain", 0), p.get("pan", 0), p.get("mute", False), p.get("solo", False))
            for p in json.loads(path.read_text(encoding="utf-8"))["parts"]
        ]

    assert balances(mixed) == [(-18.4, -26, True, False), (0, 48, False, True)]
    assert balances(restored) == balances(other)
    window(
        other,
        """size 1600 1000
key M
shot before.png
click 1255 587
click 1386 587
click 1497 587
shot solo.png
click 1120 516
shot restored.png
key Esc
click 130 440
key R
type A little quieter
click 912 554
click 899 613
click 1114 604
key R
type All the way through
click 912 554
tap Whole piece
click 1114 584
size 760 520
shot small.png
""",
    )
    assert picture("solo.png") != picture("restored.png")
    picture("small.png", 760, 520)
    notes = json.loads(subprocess.check_output([CLI, "show", other]))["review"]["remarks"]
    assert notes[0]["part"] == 1 and notes[0]["end"] > notes[0]["start"]
    assert notes[1]["whole"] and notes[1]["part"] == 1
    window(score, "size 1600 1000\nclick 130 440\nclick 102 113\nclick 902 433\n"
           "close\nshot discarded.png\n")
    assert not (tmp / "discarded.png").exists() and score.read_bytes() == other.read_bytes()
    kept = json.loads(Path(f"{score}.work").read_bytes())
    assert kept["head"] != kept["original"] and kept["back"]
    window(score, "size 1600 1000\nkey Ctrl Z\nclose\n")
    undone = json.loads(Path(f"{score}.work").read_bytes())
    assert undone["head"] == kept["back"][-1]["stamp"] and undone["forth"]
    window(score, "size 1600 1000\nkey Ctrl Shift Z\nclose\n")
    assert json.loads(Path(f"{score}.work").read_bytes())["head"] == kept["head"]
    # An agent exporting a take must get the version the listener hears.
    authored = tmp / "authored.ts"
    subprocess.run([CLI, "convert", ROOT / "cases/chimes.json", authored], check=True, capture_output=True)
    before = authored.read_bytes()
    window(authored, "size 960 600\nkey M\nclick 630 242\npause 8000\nclose\n")
    assert authored.read_bytes() == before
    take = tmp / "working-take"
    subprocess.run([CLI, "render", authored, "--out", take], check=True, capture_output=True)
    for path in (authored, take / "piece.ts", take / "piece.json"):
        assert json.loads(subprocess.check_output([CLI, "show", path]))["parts"][0]["gain"] == -18.4

    # Route script paths through the desktop picker and drop handlers.
    incoming = tmp / "drop here.json"
    incoming.write_text(json.dumps(dict(second, title="Dropped piece")), encoding="utf-8")
    saved = tmp / "saved copy.json"
    export = tmp / "export.wav"
    window(
        "",
        f"""size 960 600
key Ctrl O
file
file {incoming}
pause 8000
see Dropped piece
file {score}|{incoming}
see Drop one piece at a time.
see Dropped piece
key Ctrl S
file {saved}
key Ctrl E
file {export}
pause 8000
key Ctrl O
file {other}
pause 8000
see Copper chimes
""",
    )
    assert json.loads(saved.read_text(encoding="utf-8"))["title"] == "Dropped piece"
    assert export.read_bytes()[:4] == b"RIFF" and export.stat().st_size > 44
    window("", "size 960 600\nshot blank.png\nclose\nshot closed.png\n")
    assert not (tmp / "closed.png").exists()
    picture("blank.png", 960, 600)


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        check(Path(folder))
    print("Window, undo, takes, loop and reviews passed")
