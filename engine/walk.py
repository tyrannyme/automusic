"""Walk through the window the way a hand does, offscreen and without sound.

Every step uses a separate press and release. Jobs run side by side on their
own copies, so nothing here touches a person's songs or projects. Name jobs to
run only those, for example `python3 engine/walk.py exits film`.
"""

from concurrent.futures import ThreadPoolExecutor
import http.server
import json
import os
from pathlib import Path
import select
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import traceback
import zipfile

ROOT = Path(__file__).resolve().parent
APP = Path(os.environ["AUTOMUSIC_WINDOW"]).resolve()
CLI = Path(os.environ.get("AUTOMUSIC_CLI", APP)).resolve()
LARGE, SMALL = "1600 1000", "960 600"
# The Mac keeps its own three buttons to the left of the menu.
MENU = (123 if sys.platform == "darwin" else 53, 20)
AT_MENU = f"{MENU[0]} {MENU[1]}"
PROJECT = "p123456789abc"
ASKS = ("Save changes", "Discard", "Don’t save", "Unsaved")
JOBS = {}


def job(f):
    JOBS[f.__name__] = f
    return f


def environment(folder):
    env = dict(os.environ, ALSA_CONFIG_PATH=os.devnull, AUTO_PROJECTS_FILE=str(folder / "projects.json"))
    for name in ("DISPLAY", "WAYLAND_DISPLAY"):
        env.pop(name, None)
    return env


def run(folder, path, steps, *args, fails=False, limit=60, env=None):
    """Play the steps and return the probes with the time each one arrived."""
    handle, script = tempfile.mkstemp(dir=folder, suffix=".steps")
    with os.fdopen(handle, "w", encoding="utf-8") as f:
        f.write(steps.replace("{here}", str(folder)).strip() + "\n")
    child = subprocess.Popen(
        [APP, path, *args, "--script", script], cwd=folder, env=dict(environment(folder), **(env or {})),
        stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace",
    )
    timer = threading.Timer(limit, child.kill)
    timer.start()
    seen, other = [], []
    try:
        for line in child.stderr:
            if line.startswith("@frame "):
                seen.append((time.perf_counter(), []))
            elif line.startswith("@"):
                if seen:
                    seen[-1][1].append(line.rstrip("\n"))
            else:
                other.append(line)
        code = child.wait()
    finally:
        timer.cancel()
        os.unlink(script)
    said = "".join(other).strip()
    if fails:
        assert code, f"Expected a failure:\n{steps}"
        return said
    assert code == 0, f"{said or f'exit {code}'}\n--- steps\n{steps}"
    run.said = said
    return seen


def places(frame):
    """The middle of everything with a name in one frame. The last one is on top."""
    found = {}
    for line in frame[1]:
        if line.startswith("@word "):
            _, _, x, y, w, h, _, word = line.split(" ", 7)
            found[word] = (int(x) + int(w) // 2, int(y) + int(h) // 2)
    return found


def press(at, right=False):
    button = " right" if right else ""
    return f"move {at[0]} {at[1]}\npress{button}\nwait 90\nrelease{button}\n"


def drag(start, end):
    return f"move {start[0]} {start[1]}\npress\nmove {(start[0]+end[0])//2} {(start[1]+end[1])//2}\nwait 60\nmove {end[0]} {end[1]}\nwait 60\nrelease\n"


def score(title="Test", **extra):
    source = json.loads((ROOT / "cases/chimes.json").read_text(encoding="utf-8"))
    return dict(source, title=title, sections=[[0, "Start"], [3, "Chorus"]], **extra)


def heavy(title, parts=14):
    """A piece whose mix takes longer than anything a person does in between."""
    notes = [[i * 0.5, 50 + (i * 7) % 24, 0.9, 70] for i in range(1200)]
    parts = [{"instrument": "bell-synth", "name": f"Part {i + 1}", "pan": i * 9 - 60, "notes": notes} for i in range(parts)]
    return {"format": 1, "title": title, "tempo": [[0, 500000]], "length": 602, "room": 0.3, "parts": parts}


def shelf(folder, count, first=None):
    pieces = folder / "pieces"
    pieces.mkdir()
    project = {"id": PROJECT, "name": "Practice", "made": 1, "by": "person", "folders": [], "aliases": [], "folder_by": []}
    (folder / "projects.json").write_text(json.dumps({"version": 1, "projects": [project]}), encoding="utf-8")
    now = time.time()
    for i in range(count):
        path = pieces / f"{i:02}.json"
        path.write_text(json.dumps(first if first and i == 0 else score(f"Test {i:02}")), encoding="utf-8")
        os.utime(path, (now - 100 * i, now - 100 * i))
    return pieces


def belongs(path):
    last = {}
    n = 1
    while (file := Path(f"{path}.review.{n}")).exists():
        last = json.loads(file.read_text(encoding="utf-8"))
        n += 1
    return last.get("project", "")


def work(path):
    file = Path(f"{path}.work")
    return json.loads(file.read_bytes()) if file.exists() else None


def rows(count, size=LARGE):
    """The middle of a row's title and the distance to the next row."""
    high = int(size.split()[1])
    if count <= 2:
        step = max((high - 136) * 0.5, 180)
    elif count <= 6:
        step = max((high - 120) / 3, 265)
    else:
        step = min(max(high * 0.195, 162), 215)
    return lambda i: (600 if size == LARGE else 450, int(120 + step * (i + 0.5) - (60 if step > 260 else 20)))


def side(folder, pieces, size, name, steps=""):
    """Find a name in the column of projects."""
    frame = run(folder, pieces, f"size {size}\n{steps}probe\nclose")[-1]
    return places(frame)[name]


@job
def projects(folder):
    def one(task):
        count, size = task
        here = folder / f"{count}-{size.split()[0]}"
        here.mkdir()
        pieces = shelf(here, count)
        at = rows(count, size)
        (pieces / "01.json.review.1").write_text(json.dumps({
            "project": PROJECT, "revision": 1, "remarks": [], "approved": False, "version": "",
        }), encoding="utf-8")
        wide = size == LARGE
        opened = "" if wide or True else "tap Projects\n"
        name = side(here, pieces, size, "Practice", opened)
        first, second = pieces / "00.json", pieces / "01.json"
        # Carry one song there. The song stays closed, and the list stays put.
        steps = f"size {size}\n{opened}"
        run(here, pieces, steps + drag(at(0), name) + "wait 200\ngone Say what to change\nclose")
        assert belongs(first) == PROJECT
        # Let go over nothing: nothing happens. Then move it out by its menu and undo that.
        run(here, pieces, steps + drag(at(0), (at(0)[0] + 200, at(0)[1] + 30)) + "wait 100\ngone Say what to change\nclose")
        assert belongs(first) == PROJECT
        menu = run(here, pieces, steps + press(at(0), right=True) + "probe\ntap Move to project…\nwait 60\nprobe\nclose")
        assert {"Open piece", "Play or pause", "Move to project…"} <= places(menu[0]).keys()
        choices = places(menu[1])
        assert "Practice" in choices and "No project" in choices, choices
        move = steps + press(at(0), right=True) + "tap Move to project…\nwait 60\n" + press(choices["No project"]) + "wait 200\n"
        run(here, pieces, move + "close")
        assert belongs(first) == "-"
        run(here, pieces, steps + press(at(0), right=True) + "tap Move to project…\nwait 60\n" + press(choices["Practice"])
            + "wait 200\nkey Ctrl Z\nwait 200\nclose")
        assert belongs(first) == "-", "Undo put the song somewhere else"
        # Pick two with Ctrl, carry both, and take both back with one Undo.
        other = 2 if count > 2 else 1
        was = belongs(pieces / f"{other:02}.json")
        both = steps + f"click {at(0)[0]} {at(0)[1]} 1\nclick {at(other)[0]} {at(other)[1]} 1\ngone Say what to change\n" + drag(at(0), name) + "wait 200\n"
        run(here, pieces, both + "key Ctrl Z\nwait 200\nclose")
        assert (belongs(first), belongs(pieces / f"{other:02}.json")) == ("-", was)
        run(here, pieces, both + "close")
        assert (belongs(first), belongs(pieces / f"{other:02}.json")) == (PROJECT, PROJECT)
        run(here, pieces, steps + press(name) + "wait 100\nsee Test 00\nsee Test 01\n"
            + ("gone Test 03\n" if count > 2 else "") + press(at(0)) + "pause 8000\nsee Say what to change\nclose")
        # A folder a project owns holds its songs, unless a person decided otherwise.
        book = json.loads((here / "projects.json").read_text(encoding="utf-8"))
        book["projects"].append({"id": "p999999999abc", "name": "Folder", "made": 2, "by": "person",
                                 "folders": [str(pieces.resolve())], "aliases": [], "folder_by": ["person"]})
        (here / "projects.json").write_text(json.dumps(book), encoding="utf-8")
        for path in (first, second):
            for file in pieces.glob(path.name + ".review.*"):
                file.unlink()
        (pieces / "01.json.review.1").write_text(json.dumps({
            "project": "-", "revision": 1, "remarks": [], "approved": False, "version": "",
        }), encoding="utf-8")
        place = side(here, pieces, size, "Folder", opened)
        run(here, pieces, steps + press(place) + "wait 100\nsee Test 00\ngone Test 01\nclose")
    each(one, [(n, s) for n in (2, 50) for s in (LARGE, SMALL)])
    return "carried, moved by menu, undone, two at once, inferred from a folder, kept after reopening"


# What may be open when a person leaves, and a word that only it shows.
PANELS = {
    "nothing": ("", ""),
    "mixer": ("key M\nsee Restore recording\n", "Restore recording"),
    "notes": ("key Ctrl K\ntype Edit notes\nkey Enter\nwait 60\nsee Strength\n", "Strength"),
    "remark": ("key R\ntype Keep this thought\nsee Add remark\n", "Add remark"),
    "remarks": ("key Q\nwait 60\nsee Add remark\n", "Add remark"),
    "menu": ("click " + AT_MENU + "\nwait 60\nsee Export MIDI…\n", "Export MIDI…"),
    "search": ("key Ctrl K\nwait 60\ntype Chorus\nsee Chorus\n", "Commands"),
}


def leave(size, where):
    bar = where
    return {
        "button": press(bar["All pieces"]) + "HALL",
        "back": "back\nHALL",
        "next": press(bar["next"]) + "PIECE",
        "previous": press(bar["previous"]) + "PIECE",
        "find": "key Ctrl K\nwait 60\ntype Test 02\nwait 60\nkey Enter\nPIECE",
        "drop": "file {here}/other.json\nPIECE",
        "open": "key Ctrl O\nfile {here}/other.json\nPIECE",
        "new": "key Ctrl N\nwait 60\nkey Enter\nPIECE",
        "close": "close\nGONE",
    }


@job
def exits(folder):
    """Change the level, then leave in every way with every panel open."""
    base = folder / "base"
    base.mkdir()
    pieces = shelf(base, 3)
    (base / "other.json").write_text(json.dumps(score("Dropped")), encoding="utf-8")
    faders, bar = {}, {}
    for size in (LARGE, SMALL):
        seen = run(base, pieces / "00.json", f"size {size}\npause 8000\nprobe\nkey M\nwait 60\nprobe\nclose")
        faders[size] = x, y = level(seen[1], size)
        # A changed song says so beside its title, which moves the arrows.
        copy = folder / f"look-{size.split()[0]}"
        shutil.copytree(base, copy)
        seen = run(copy, copy / "pieces/00.json", f"size {size}\nkey M\n{drag((x, y), (x - 40, y))}key Esc\npause 8000\nprobe\nclose")
        bar[size] = dict(places(seen[0]), **arrows(seen[0]))

    def one(task):
        size, panel, way = task
        here = folder / f"{size.split()[0]}-{panel}-{way}"
        shutil.copytree(base, here)
        song = here / "pieces/00.json"
        original = song.read_bytes()
        x, y = faders[size]
        change = f"key M\n" + drag((x, y), (x - 40, y)) + "key Esc\ngone Restore recording\n"
        opens, word = PANELS[panel]
        # A menu, a list or a search box takes the first press for itself, as it should.
        first = "key Esc\n" if panel in ("menu", "remarks", "search") and way not in ("drop", "close") else ""
        if panel == "remark" and way in ("button", "next", "previous", "find", "open", "new"):
            first = "key Esc\n"
        steps = leave(size, bar[size])[way]
        if way == "back" and panel in ("mixer", "notes", "remark"):
            steps = "back\n" + steps  # Back closes what is open before it leaves, like Escape.
        gone = f"gone {word}\n" if word else ""
        # A new piano piece opens its own notes.
        checks = ("" if (panel, way) == ("notes", "new") else gone) + "".join(f"gone {w}\n" for w in ASKS)
        steps = steps.replace("HALL", "wait 60\nsee New piece\n" + checks).replace("PIECE", "pause 8000\n" + checks).replace("GONE", "")
        run(here, song, f"size {size}\n{change}pause 8000\n{opens}{first}{steps}\nclose")
        assert song.read_bytes() == original, "The song itself changed"
        state = work(song)
        assert state and state["head"] != state["original"], "The change was lost"
        # Come back, by hand and by starting again. The change is there and the panel isn't.
        back = f"size {size}\npause 8000\n" + gone + "see Edited\n"
        if panel == "remark":
            back += "key R\nwait 30\nsee Keep this thought\nkey Esc\n"
        run(here, song, back + "key Ctrl Z\npause 8000\ngone Edited\nkey Ctrl Shift Z\npause 8000\nsee Edited\nclose")
        shutil.rmtree(here)
    ways = ("button", "back", "next", "previous", "find", "drop", "open", "new", "close")
    tasks = [(s, p, w) for s in (LARGE, SMALL) for p in PANELS for w in ways]
    each(one, tasks)
    return f"{len(tasks)} ways out, every change kept, no question asked, nothing left open"


def arrows(frame, name="Test 00"):
    """The two arrows beside the title have no words. They flank it."""
    words = places(frame)
    title = next(v for k, v in words.items() if k == name)
    lefts = []
    for line in frame[1]:
        if line.startswith("@hand ") and " press " in line:
            _, _, x, y, w, h, *_ = line.split()
            lefts.append((int(x) + int(w) // 2, int(y) + int(h) // 2))
    # What has a word, such as Restore original, is no arrow.
    near = [p for p in lefts if p[1] < 44 and not any(any(map(str.isalpha, k)) and abs(p[0] - q[0]) < 8 and abs(p[1] - q[1]) < 12 for k, q in words.items())]
    near.sort()
    before = [p for p in near if p[0] < title[0] - 20]
    after = [p for p in near if p[0] > title[0] + 20]
    assert before and after, near
    return {"previous": before[-1], "next": after[0]}


def level(frame, size):
    """The middle of the first level in the mixer."""
    w, h = map(int, size.split())
    small = w < 1190 or h < 720
    foot, tape = (60, 80) if small else (74, min(max(h * 0.121, 82), 122))
    stage = h - 44 - foot - tape
    left = w - min(max(w * 0.023, 20), 40) - 572
    top = max(44 + stage - (88 + 46 * 2 + 106) - 28, 44)
    return int(left + 193 + 71), int(top + 96)


@job
def menus(folder):
    """Press the menu button, then every row in turn, in both sizes, in a song and in the list."""
    pieces = shelf(folder, 3)
    library = json.loads((ROOT / "library.json").read_text(encoding="utf-8"))
    extra = len(library["ids"]) + len(library["members"])
    tasks = []
    for size in (LARGE, SMALL):
        for page, start in (("song", pieces / "00.json"), ("list", pieces)):
            top = MENU
            frame = run(folder, start, f"size {size}\npause 8000\nmove {AT_MENU}\npress\nwait 90\nrelease\nwait 30\nprobe\nclose")[0]
            before = run(folder, start, f"size {size}\npause 8000\nprobe\nclose")[0]
            fresh = {k: v for k, v in places(frame).items() if k not in places(before) or places(before)[k] != v}
            tasks += [(size, page, start, top, name, at) for name, at in fresh.items() if at[0] < 230]
    expect = {
        "Search": "see Search", "All pieces": "see New piece", "New piano piece…": "see Tempo\nkey Enter\npause 8000\nsee Strength", "Edit notes": "see Strength",
        "Mix": "see Restore recording", "Say what to change": "see Add remark", "Approve": "see Approved", "Sections": "see Chorus",
        "Remarks": "see Add remark", "Export video": "see Export video · 4K…", "Edit": "see Edit notes", "View": "see Sections",
        "Open piece…": "file {here}/pieces/01.json\npause 8000\nsee Test 01",
        "Save score as…": "file {here}/$n-copy.json\npause 8000", "Export WAV…": "file {here}/$n.wav\npause 8000",
        "Export MIDI…": "file {here}/$n.mid\npause 8000",
        "Title, tempo and length…": "see beats a minute", "Only some bars…": "see of 2", "Add part…": "see Find an instrument, or one of $extra extra ones\ntype celesta\nwait 60\nsee Mustel Celesta", "Choose take B…": "file {here}/pieces/02.json\npause 8000",
    }
    made = {"Save score as…": "-copy.json", "Export WAV…": ".wav", "Export MIDI…": ".mid"}

    def one(task):
        size, page, start, top, name, at = task
        here = folder / f"{size.split()[0]}-{page}-{abs(hash(name))}"
        here.mkdir()
        shutil.copytree(pieces, here / "pieces")
        shutil.copy(folder / "projects.json", here)
        begin = here / "pieces" / start.name if page == "song" else here / "pieces"
        slide = f"size {size}\npause 8000\n{press(top)}wait 30\n{press(at)}wait 60\n"
        run(here, begin, slide + expect.get(name, "").replace("$n", "made").replace("$extra", str(extra)) + "\nclose")
        if name in made:
            assert (here / f"made{made[name]}").stat().st_size > 20, name
        shutil.rmtree(here)
    each(one, tasks)
    names = {t[4] for t in tasks}
    assert {"Export video", "Edit notes", "Loop", "Undo", "Open piece…"} <= names, names
    return f"{len(tasks)} rows pressed, {len(names)} different"


@job
def review(folder):
    """Remarks, a reply from the agent, approval, takes and a change, in both sizes, closed and opened in between."""
    def one(size):
        here = folder / size.split()[0]
        here.mkdir()
        pieces = shelf(here, 2)
        song = pieces / "00.json"
        bar = places(run(here, song, f"size {size}\npause 8000\nprobe\nclose")[0])
        begin = f"size {size}\npause 8000\n"
        run(here, song, begin + press(bar["Say what to change"]) + "type Softer here\nkey Enter\nwait 80\nclose")
        run(here, song, begin + "key R\ntype Brighter at the end\nkey Enter\nwait 80\nkey Q\nwait 60\nsee Softer here\nsee Brighter at the end\nclose")
        said = json.loads(subprocess.check_output([CLI, "show", song]))["review"]
        assert [r["text"] for r in said["remarks"]] == ["Softer here", "Brighter at the end"] and not said["approved"]
        subprocess.run([CLI, "reply", song, "1", "It is softer now."], check=True, capture_output=True)
        run(here, song, begin + "key Q\nwait 60\nsee It is softer now.\nkey Esc\n" + press(bar["Approve"]) + "wait 80\nsee Approved\nclose")
        assert json.loads(subprocess.check_output([CLI, "show", song]))["review"]["approved"]
        run(here, song, begin + "see Approved\nback\nwait 60\nsee Approved\nforward\n" + press(bar["Approve"]) + "wait 80\ngone Approved\nclose")
        run(here, song, begin + "key B\nfile {here}/pieces/01.json\npause 8000\nkey Space\nwait 200\nkey A\nwait 60\nkey B\nwait 60\nkey M\nsee Restore recording\nback\nwait 60\ngone Restore recording\nback\nsee New piece\nclose")
    each(one, (LARGE, SMALL))
    return "remarks, reply, approval and takes, after closing and opening again"


class Gate:
    """Hold the window at a step: it writes a picture to a pipe that nobody reads yet."""

    def __init__(self, folder, name):
        self.path = folder / f"{name}.png"
        os.mkfifo(self.path)
        self.step = f"shot {self.path.name}\n"

    def wait(self, then, window):
        """Do something while the window `window` (a future) is held. It fails with the window."""
        pipe = os.open(self.path, os.O_RDONLY | os.O_NONBLOCK)
        try:
            ready = select.poll()
            ready.register(pipe, select.POLLIN)
            while not ready.poll(50):
                if window.done():
                    window.result()
                    raise AssertionError("The window closed before it got here")
            value = then()
            os.set_blocking(pipe, True)
            while os.read(pipe, 1 << 20):
                pass
        finally:
            os.close(pipe)
        return value


def prepare(folder, *songs):
    """Mix the songs beforehand, so that a later wait is only for what is being tested."""
    subprocess.run([APP, "--prepare", *map(str, songs)], check=True, env=environment(folder))


@job
def agent(folder):
    """The agent saves a new score while a person has the song open. The window stays usable."""
    pieces = shelf(folder, 2, heavy("Long one", 6))
    song = pieces / "00.json"
    prepare(folder, song)
    gate = Gate(folder, "gate")
    revised = json.loads(song.read_bytes())
    revised["title"] = "Revised"
    new = Gate(folder, "new")
    steps = ("size 1600 1000\npause 50000\nkey Space\nwait 900\n" + gate.step + "probe\n" + "wait 640\n" * 2 + "see Revised\nprobe\nsee Rendering\nkey M\nprobe\n"
             "see Restore recording\nback\nback\nsee New piece\nprobe\n" + new.step + "close")
    holder = ThreadPoolExecutor(1)
    result = holder.submit(run, folder, song, steps)
    gate.wait(lambda: song.write_text(json.dumps(revised), encoding="utf-8"), result)
    new.wait(lambda: None, result)
    seen = result.result()
    steps = [1000 * (b[0] - a[0]) for a, b in zip(seen, seen[1:])]
    assert steps[1] < 250 and steps[2] < 250, steps
    return f"loaded while its mix renders, mixer after {steps[1]:.0f} ms, list after {steps[2]:.0f} ms"


@job
def times(folder):
    """Time from the release to the next finished frame, and until everything has arrived."""
    budget = float(os.environ.get("WALK_BUDGET_MS", "250"))
    report = []
    for count in (2, 50):
        here = folder / str(count)
        here.mkdir()
        pieces = shelf(here, count, heavy("Test 00"))
        at = rows(count)
        prepare(here, *(pieces / f"{i:02}.json" for i in range(min(count, 4))))
        frame = run(here, pieces / "01.json", "size 1600 1000\npause 8000\nprobe\nclose")[0]
        where = places(frame)
        bar = arrows(frame, "Test 01")
        home = where["All pieces"]
        states = {
            "still": "", "playing": "key Space\nwait 300\n",
            "moved": "key M\n" + drag(level(frame, LARGE), (level(frame, LARGE)[0] - 30, level(frame, LARGE)[1])) + "key Esc\npause 8000\n",
            "rendering": "",
        }
        for state, start in states.items():
            def timed(name, where):
                return f"move {where[0]} {where[1]}\nwait 40\npress\nwait 40\nprobe lists\nrelease\nprobe lists\n" + ("" if state == "rendering" else "pause 20000\nprobe lists\n")
            third = (at(1)[0], at(1)[1])
            if state == "rendering":
                # A new length makes the long piece mix again for the whole time. Leave it, and go back to it.
                (pieces / "00.json").write_text(json.dumps(heavy("Test 00") | {"length": 601}), encoding="utf-8")
                actions = [("back", home), ("open", at(0)), ("next", bar["next"]), ("previous", bar["previous"]), ("back", home)]
                begin, first = pieces / "00.json", "size 1600 1000\nwait 300\nsee Rendering\n"
            else:
                actions = [("back", home), ("open", third), ("next", bar["next"]), ("previous", bar["previous"]), ("back", home), ("open", third)]
                if count == 2:
                    actions = [a for a in actions if a[0] not in ("next", "previous")]
                begin, first = pieces / "01.json", "size 1600 1000\npause 20000\n" + start
            seen = run(here, begin, first + "".join(timed(*a) for a in actions) + "close", limit=90)
            size = 2 if state == "rendering" else 3
            groups = [seen[i:i + size] for i in range(0, len(seen), size)]
            line = []
            for (name, _), g in zip(actions, groups):
                shown = 1000 * (g[1][0] - g[0][0])
                arrived = f"/{1000 * (g[2][0] - g[0][0]):.0f}" if size == 3 else ""
                line.append(f"{name} {shown:.0f}{arrived}")
                assert shown < budget, f"{count} songs, {state}: {name} took {shown:.0f} ms"
            report.append(f"  {count:2} songs, {state}: " + ", ".join(line))
    return "first picture/everything there, in ms\n" + "\n".join(report)


@job
def film(folder):
    """Cancel while it mixes, while it encodes and by closing, and let another program take the name."""
    def names(here, title):
        return sorted(f.name for f in here.iterdir() if title in f.name)

    def start(large, size="1600 1000"):
        # By the menu, as a hand does it.
        return f"size {size}\nclick {AT_MENU}\nwait 60\ntap Export video\nwait 60\ntap Export video · {'4K' if large else '1080p'}…\n"

    def mixing():
        here = folder / "mixing"
        here.mkdir()
        (here / "long.json").write_text(json.dumps(heavy("Long one", 6)), encoding="utf-8")
        prepare(here, here / "long.json")
        gate = Gate(here, "gate")
        steps = start(False) + "file {here}/film.mp4\nwait 200\nsee Mixing the video\n" + gate.step + "probe lists\ntap Cancel\npause 20000\nprobe lists\nsee Video export cancelled.\nclose"
        result = ThreadPoolExecutor(1).submit(run, here, here / "long.json", steps, limit=55)
        gate.wait(lambda: time.sleep(0.5), result)
        seen = result.result()
        took = 1000 * (seen[1][0] - seen[0][0])
        assert not names(here, "film"), names(here, "film")
        return f"mixing {took:.0f} ms"

    def encoding(close):
        here = folder / ("closing" if close else "encoding")
        here.mkdir()
        song = here / "song.json"
        song.write_text(json.dumps(score("Song", ) | {"length": 60}), encoding="utf-8")
        gate = Gate(here, "gate")
        end = "close" if close else "tap Cancel\npause 20000\nprobe lists\nsee Video export cancelled.\nclose"
        steps = start(True) + "file {here}/film.mp4\n" + "wait 200\n" + gate.step + "wait 400\nprobe lists\n" + end
        began = ThreadPoolExecutor(1).submit(run, here, song, steps, limit=55)

        def until():
            limit = time.time() + 40
            while time.time() < limit:
                for file in here.glob("film.mp4.job-*/progress"):
                    if file.read_text() not in ("", "0"):
                        return True
                time.sleep(0.01)
            return False
        assert gate.wait(until, began), "The encoder never started"
        seen = began.result()
        done = time.perf_counter()
        took = 1000 * ((done if close else seen[1][0]) - seen[0][0])
        assert not names(here, "film"), names(here, "film")
        return f"{'closing' if close else 'encoding'} {took:.0f} ms"

    def race():
        here = folder / "race"
        here.mkdir()
        song = here / "song.json"
        song.write_text(json.dumps(score("Song")), encoding="utf-8")
        gate = Gate(here, "gate")
        steps = start(False) + "file {here}/film.mp4\nwait 100\n" + gate.step + "pause 40000\nsee The movie already exists\nclose"
        result = ThreadPoolExecutor(1).submit(run, here, song, steps, limit=55)

        def take():
            limit = time.time() + 40
            while not list(here.glob("film.mp4.*.work")):
                assert time.time() < limit, "The encoder never started"
                time.sleep(0.002)
            (here / "film.mp4").write_bytes(b"somebody else's film")
        gate.wait(take, result)
        result.result()
        assert (here / "film.mp4").read_bytes() == b"somebody else's film"
        assert names(here, "film") == ["film.mp4"], names(here, "film")
        return "the other file stayed"

    def whole():
        here = folder / "whole"
        here.mkdir()
        song = here / "song.json"
        song.write_text(json.dumps(score("Song")), encoding="utf-8")
        # Go on working while it is made.
        run(here, song, start(False, SMALL) + "file {here}/film.mp4\nkey M\nsee Restore recording\nback\nback\nsee New piece\nforward\npause 40000\nsee Saved\nclose")
        assert names(here, "film") == ["film.mp4"] and (here / "film.mp4").stat().st_size > 50000
        return "saved from the menu"
    with ThreadPoolExecutor(2) as pool:
        results = [pool.submit(f, *a) for f, *a in ((mixing,), (encoding, False), (encoding, True), (race,), (whole,))]
        return "cancelled: " + ", ".join(r.result() for r in results)


@job
def editing(folder):
    """Everything a person changes about a piece, each undone and done again, and what the agent sees of it."""
    begin = f"size {LARGE}\npause 20000\n"
    find = "key Ctrl K\nwait 60\ntype {}\nwait 60\nkey Enter\nwait 90\n"
    still = "pause 20000\nwait 60\n"

    def piece(name, **extra):
        here = folder / name
        here.mkdir()
        song = here / "song.json"
        song.write_text(json.dumps(score("Song", **extra)), encoding="utf-8")
        return here, song

    def now(song):
        out = song.with_name(f"now-{time.perf_counter_ns()}.json")
        subprocess.run([CLI, "midi", song, out], check=True, capture_output=True)
        return json.loads(out.read_text(encoding="utf-8"))

    def remarks(song):
        n = 1
        while Path(f"{song}.review.{n + 1}").exists():
            n += 1
        return json.loads(Path(f"{song}.review.{n}").read_text(encoding="utf-8"))["remarks"]

    def same(here, song):
        """What the window exports is what the agent renders, sample for sample."""
        run(here, song, begin + "key Ctrl E\nfile {here}/window.wav\npause 20000\nsee Saved\nclose")
        subprocess.run([CLI, "render", song, "--out", here / "take"], check=True, capture_output=True)
        assert (here / "window.wav").read_bytes() == (here / "take/mix.wav").read_bytes()

    def parts():
        here, song = piece("parts")
        x, y = level(None, LARGE)
        more = lambda n: press((x + 278, y + 46 * n)) + "wait 60\n"
        # Two remarks, one on each part, follow their parts.
        marks = [dict(text=t, start=0.5, end=0.5, part=p, whole=False, take="A", targets=[dict(part=p, beat=0.5, key=79)]) for t, p in (("First", 1), ("Second", 2))]
        Path(f"{song}.review.1").write_text(json.dumps(dict(revision=1, remarks=marks, version="")), encoding="utf-8")
        run(here, song, begin + "key M\nwait 90\ntap Add part\nwait 60\ntype lead syn\nwait 60\nkey Enter\n" + still
            + "see Lead Synth\nclick 1000 400\n" + still + "close")
        p = now(song)
        assert [a["instrument"] for a in p["parts"]] == ["bell-synth", "bell-synth", "lead-synth"] and len(p["parts"][2]["notes"]) == 1, p["parts"]
        same(here, song)
        small = level(None, LARGE)[1] - 46  # one more row makes the mixer taller
        at = lambda n: press((x + 278, small + 46 * n)) + "wait 60\n"
        run(here, song, begin + "key M\nwait 90\n" + at(0) + "tap Remove part\n" + still + "close")
        p = now(song)
        assert [a["instrument"] for a in p["parts"]] == ["bell-synth", "lead-synth"]
        assert [(r["part"], [t["part"] for t in r["targets"]]) for r in remarks(song)] == [(0, []), (1, [1])], remarks(song)
        same_again = now(song)
        run(here, song, begin + "key Ctrl Z\n" + still + "close")
        assert [a["instrument"] for a in now(song)["parts"]] == ["bell-synth", "bell-synth", "lead-synth"]
        assert [(r["part"], [t["part"] for t in r["targets"]]) for r in remarks(song)] == [(1, [1]), (2, [2])], remarks(song)
        run(here, song, begin + "key Ctrl Shift Z\n" + still + "close")
        assert now(song) == same_again
        run(here, song, begin + "key Ctrl Z\n" + still + "key Ctrl Z\n" + still + "key Ctrl Z\n" + still + "gone Edited\ngone Lead Synth\nclose")
        assert len(now(song)["parts"]) == 2
        run(here, song, begin + "key M\nwait 90\n" + more(1) + "tap Rename…\nwait 60\nkey Ctrl A\ntype Deep bell\nkey Enter\n" + still + "see Deep bell\nkey M\nwait 60\ngone Rendering\nclose")
        assert now(song)["parts"][1]["name"] == "Deep bell"
        return "parts"

    def shape():
        here, song = piece("shape", ride=[[0, -2], [1, 0]])
        old = now(song)
        open_form = begin + find.format("Title, tempo")
        run(here, song, open_form + "key Ctrl A\ntype Slow bells\nkey Tab\nkey Ctrl A\ntype nonsense\nkey Enter\nwait 60\nsee Write the tempo as a number\nkey Esc\nwait 60\ngone beats a minute\ngone Edited\nclose")
        run(here, song, open_form + "key Ctrl A\ntype Slow bells\nkey Tab\nkey Ctrl A\ntype 60\nkey Tab\nkey Ctrl A\ntype 1\nkey Enter\nwait 60\nsee Choose 2 or more\nkey Ctrl A\ntype 5\nkey Enter\n" + still + "see Slow bells\nsee Bar 1 of 5\nclose")
        p = now(song)
        faster = old["tempo"][0][1] / 1000000
        assert p["title"] == "Slow bells" and p["length"] == 20 and abs(p["tempo"][0][1] - 1000000) < 0.01
        assert abs(p["tempo"][1][1] - old["tempo"][1][1] / faster) < 0.01 and abs(p["ride"][1][0] - 1 / faster) < 0.001, (p["tempo"], p["ride"])
        same(here, song)
        run(here, song, begin + "key Ctrl Z\n" + still + "gone Edited\nclose")
        assert now(song) == old
        return "title, tempo and length"

    def whole():
        here, song = piece("whole")
        old = now(song)
        x, y = level(None, LARGE)
        over, room = y + 92 + 13, y + 92 + 46 + 13
        run(here, song, begin + "key M\nwait 90\n" + drag((x + 20, over), (x - 30, over)) + still + drag((x - 64, room), (x, room)) + still + "close")
        p = now(song)
        assert p["master"] < -5 and 0.4 < p["room"] < 0.6, (p["master"], p["room"])
        same(here, song)
        run(here, song, begin + "key Ctrl Z\n" + still + "key Ctrl Z\n" + still + "gone Edited\nclose")
        assert now(song) == old
        run(here, song, begin + "key Ctrl Shift Z\n" + still + "key Ctrl Shift Z\n" + still + "key M\nwait 90\n" + press((x - 144, y - 79)) + still + "close")
        assert now(song) == old
        return "room and overall level"

    def notes():
        here, song = piece("notes")
        old = now(song)["parts"][0]["notes"]
        # The first note begins at the needle, which is the middle of the window.
        row = places(run(here, song, begin + find.format("Edit notes") + "probe\nclose")[0])
        assert "Strength" in row
        total = sum(n[1] for n in old) / len(old)
        top = int(total) + 16
        high = ((1000 - 44 - 74 - 121 - 194) / 32)
        first = (815, int(44 + 114 + (top - 72 + 0.5) * high))
        steps = begin + find.format("Edit notes") + press(first) + still
        run(here, song, steps + "key →\nkey →\nkey ↑\nkey Shift ↑\n" + still + "close")
        p = now(song)["parts"][0]["notes"]
        assert [0.5, 73, 0.4, 80] in p and len(p) == len(old), p
        # Presses in a row are one step back.
        run(here, song, begin + "key Ctrl Z\n" + still + "gone Edited\nclose")
        assert now(song)["parts"][0]["notes"] == old
        snap = lambda name: press((290, 114)) + f"wait 60\ntap {name}\nwait 60\n"
        run(here, song, steps + snap("Triplets · 1/3 beat") + "key →\n" + still + "close")
        assert abs(now(song)["parts"][0]["notes"][0][0] - 1 / 3) < 1e-9 or any(abs(n[0] - 1 / 3) < 1e-9 for n in now(song)["parts"][0]["notes"])
        run(here, song, begin + "key Ctrl Z\n" + still + "close")
        run(here, song, steps + snap("Off") + drag((815, first[1]), (822, first[1])) + still + "close")
        moved = [n for n in now(song)["parts"][0]["notes"] if n[1] == 72][0]
        assert 0 < moved[0] < 0.25 and moved[0] * 4 % 1, moved
        # The piano at the left sounds and changes nothing.
        run(here, song, begin + "key Ctrl Z\n" + still + find.format("Edit notes") + drag((30, 300), (30, 420)) + still + "gone Edited\nkey Esc\nwait 60\nsee Say what to change\nkey Esc\nwait 60\nsee New piece\nkey Esc\nwait 60\nsee New piece\nclose")
        return "notes by keyboard, triplets and by hand"

    def bars():
        here, song = piece("bars")
        song.write_text(json.dumps(dict(json.loads(song.read_text(encoding="utf-8")), length=16)), encoding="utf-8")
        before = now(song)
        form = find.format("Only some bars") + "key Ctrl A\ntype {}\nkey Tab\nkey Ctrl A\ntype {}\n"
        export = lambda a, b, what, file: form.format(a, b) + f"tap Export…\nwait 60\ntap {what}\nwait 60\nfile {{here}}/{file}\npause 40000\nsee Saved\n"
        run(here, song, begin + form.format(2, 9) + "key Enter\nwait 60\nsee Choose bars from 1 to 4\nkey Esc\nwait 60\n"
            + form.format(2, 2) + "key Enter\nwait 90\nsee Bar 2\nsee Bar 2 of 4\nkey L\nwait 90\nsee Bar 2 of 4\ngone Rendering\n"
            + export(1, 2, "WAV…", "bars.wav") + export(1, 1, "MIDI…", "bars.mid") + export(2, 2, "Video · 1080p…", "bars.mp4") + "gone Edited\nclose", limit=110)
        assert now(song) == before, "Looking at some bars changed the piece"
        import wave
        with wave.open(str(here / "bars.wav")) as f:
            seconds = f.getnframes() / f.getframerate()
        with_all = json.loads(subprocess.check_output([CLI, "inspect", song]))
        end = (2 * 531250 + 6 * 460000) / 1e6
        assert abs(seconds - end) < 0.001, (seconds, end, list(with_all)[:5])
        out = here / "bars.json"
        subprocess.run([CLI, "midi", here / "bars.mid", out], check=True, capture_output=True)
        got = json.loads(out.read_text(encoding="utf-8"))
        assert [len(a["notes"]) for a in got["parts"]] == [4, 4] and max(n[0] + n[2] for a in got["parts"] for n in a["notes"]) <= 4.001, got
        assert (here / "bars.mp4").stat().st_size > 20000
        subprocess.run([APP, "video", song, here / "agent.mp4", "--start", "1", "--end", "2"], check=True, capture_output=True, env=environment(here))
        assert (here / "agent.mp4").stat().st_size > 10000
        return "some bars by themselves"

    def made():
        here, song = piece("made")
        run(here, here, f"size {LARGE}\nwait 200\nkey Ctrl N\nwait 90\nsee New piano piece\nkey Ctrl A\ntype First: light\nkey Tab\nkey Ctrl A\ntype 96\nkey Tab\nkey Ctrl A\ntype 12\nkey Enter\n" + still
            + "see First: light\nsee Strength\nclose")
        p = now(here / "Automusic/First- light.json")
        assert (p["title"], p["length"], round(60000000 / p["tempo"][0][1])) == ("First: light", 48, 96)
        return "a new piece"

    def imported():
        here, song = piece("imported")
        pieces = here / "pieces"
        pieces.mkdir()
        file = pieces / "Old tune.mid"
        subprocess.run([CLI, "midi", song, file], check=True, capture_output=True)
        bytes_before = file.read_bytes()
        x, y = level(None, LARGE)
        run(here, pieces, f"size {LARGE}\nwait 400\nsee Old tune\nclose")
        run(here, file, begin + "key M\nwait 90\n" + drag((x, y), (x - 40, y)) + still + "see Edited\nkey Esc\nkey R\nwait 60\ntype Softer\nkey Enter\nwait 90\nclose")
        assert file.read_bytes() == bytes_before and work(file)
        job = json.loads(subprocess.check_output([CLI, "wait", pieces, here / "clips"]))
        draft = Path(job["draft"])
        text = json.loads(draft.read_text(encoding="utf-8"))
        target = job["notes"][0]
        part = text["parts"][target["part"] - 1]
        for n in part["notes"]:
            if n[0] == target["beat"]:
                n[3] -= 20
        draft.write_text(json.dumps(text), encoding="utf-8")
        said = subprocess.run([CLI, "answer", file, "1", draft, here / "answer", "Softer now."], capture_output=True, text=True)
        assert said.returncode == 0, said.stderr
        quiet = now(file)
        run(here, file, begin + "see Softer now.\ntap Keep\n" + still + "see Change kept\nclose")
        assert now(file) != quiet and file.read_bytes() == bytes_before
        return "a MIDI file in the list"

    def answered(kind):
        """A kept answer is one step like any other, also in a song that had no edits before it."""
        here, song = piece("answered" + kind)
        if kind == "ts":
            subprocess.run([CLI, "convert", song, here / "song.ts"], check=True, capture_output=True)
            song = here / "song.ts"
        first, file = now(song), song.read_bytes()
        run(here, song, begin + "key R\nwait 60\ntype Softer\nkey Enter\nwait 90\nclose")
        job = json.loads(subprocess.check_output([CLI, "wait", song, here / "clips"]))
        draft = Path(job["draft"])
        text, target = now(song), job["notes"][0]
        for n in text["parts"][target["part"] - 1]["notes"]:
            if n[0] == target["beat"]:
                n[3] -= 20
        softer = here / f"softer.{kind}"
        (here / "softer.json").write_text(json.dumps(text), encoding="utf-8")
        if kind == "ts":
            subprocess.run([CLI, "convert", here / "softer.json", softer], check=True, capture_output=True)
        draft.write_bytes(softer.read_bytes())
        said = subprocess.run([CLI, "answer", song, "1", draft, here / "answer", "Softer now."], capture_output=True, text=True)
        assert said.returncode == 0, said.stderr
        run(here, song, begin + "see Softer now.\ntap Keep\n" + still + "see Change kept\nclose")
        kept = now(song)
        # Undone and done again by itself.
        run(here, song, begin + "key Ctrl Z\n" + still + "see Original restored\nclose")
        assert now(song) == first and song.read_bytes() == file
        run(here, song, begin + "key Ctrl Shift Z\n" + still + "close")
        assert now(song) == kept
        run(here, song, begin + "key Ctrl Z\n" + still + "close")
        assert now(song) == first
        run(here, song, begin + "key Ctrl Shift Z\n" + still + "close")
        # With edits after it.
        x, y = level(None, LARGE)
        run(here, song, begin + "key M\nwait 90\n" + drag((x, y), (x - 40, y)) + still + drag((x - 40, y), (x - 90, y)) + still + "close")
        last = now(song)
        assert last != kept
        run(here, song, begin + ("key Ctrl Z\n" + still) * 5 + "close")
        assert now(song) == first, work(song)
        run(here, song, begin + ("key Ctrl Shift Z\n" + still) * 5 + "close")
        assert now(song) == last, work(song)
        mark = json.loads(subprocess.check_output([CLI, "show", song]))["review"]["remarks"][0]
        assert mark["decision"] == "kept", mark
        return f"an answer undone and done again in .{kind}"

    with ThreadPoolExecutor(4) as pool:
        tasks = {f.__name__: pool.submit(f) for f in (parts, shape, whole, notes, bars, made, imported)}
        tasks |= {"answered " + kind: pool.submit(answered, kind) for kind in ("json", "ts")}
        said, wrong = [], []
        for name, task in tasks.items():
            try:
                said.append(task.result())
            except Exception as error:
                wrong.append(f"{name}: {where(error)}{str(error)[:900]}")
    assert not wrong, "\n\n".join(wrong)
    return ", ".join(said)


@job
def recordings(folder):
    """A piece without its recordings asks before it downloads, and goes on with what was wanted."""
    source = os.environ.get("AUTOMUSIC_SAMPLES_URL", "")
    plucked = score("Plucked")
    plucked["parts"] = [dict(plucked["parts"][0], instrument="harpsichord")]
    ask = "wait 60\nsee Download the recordings?\nsee recordings for Harpsichord aren’t on this computer yet"

    def begin(name, piece):
        here = folder / name
        here.mkdir()
        song = here / "song.json"
        song.write_text(json.dumps(piece), encoding="utf-8")
        return here, song, {"AUTOMUSIC_HOME": str(here / "home"), "AUTOMUSIC_SAMPLES_URL": source}

    def listen():
        here, song, env = begin("listen", plucked)
        run(here, song, f"size 1600 1000\npause 20000\n{ask}\nsee 5 MB\nkey Esc\nwait 60\ngone Download the recordings?\n"
            "see has no sound until\nkey Space\nwait 60\n" + ask + "\nshot {here}/ask.png\ntap Not now\nclose", env=env)
        assert not (here / "home").exists()
        run(here, song, "size 960 600\npause 20000\n" + ask + "\nkey Enter\npause 30000\nsee The recordings are here.\npause 20000\ngone Rendering\nclose", env=env)
        assert (here / "song.json.listen1").exists()
        return "listening"

    def edited():
        here, song, env = begin("edited", score("Bells"))
        prepare(here, song)
        gate = Gate(here, "gate")
        steps = "size 1600 1000\npause 20000\n" + gate.step + "wait 600\npause 20000\n" + ask + "\ntap Not now\nwait 60\nsee You hear the mix from before\ntap Download\nwait 60\n" + ask + \
            "\ntap Download\npause 30000\nsee The recordings are here.\npause 30000\ngone Rendering edit\ngone Download\nclose"
        result = ThreadPoolExecutor(1).submit(run, here, song, steps, env=env)
        gate.wait(lambda: song.write_text(json.dumps(dict(plucked, title="Revised")), encoding="utf-8"), result)
        result.result()
        return "after a change"

    def export(kind):
        here, song, env = begin(kind, plucked)
        new = here / f"out.{kind}"
        menu = "key Ctrl E\n" if kind == "wav" else "click " + AT_MENU + "\nwait 60\ntap Export video\nwait 60\ntap Export video · 1080p…\n"
        run(here, song, "size 1600 1000\npause 20000\ntap Not now\n" + menu + f"file {new}\npause 30000\n" + ask + "\ntap Download\npause 50000\nwait 60\npause 50000\nwait 60\nsee Saved\nclose", env=env)
        assert new.stat().st_size > 50000
        return kind

    def broken():
        here, song, env = begin("broken", plucked)
        env["AUTOMUSIC_SAMPLES_URL"] = str(here / "nowhere")
        run(here, song, "size 1600 1000\npause 20000\ntap Download\npause 20000\nprobe\nsee Try again\ntap Try again\npause 20000\nsee Try again\nclose", env=env)
        return "a failure offers another try"

    def silent():
        # An extra instrument that can't be played yet: nothing to download, its notes are there, the rest plays.
        with zipfile.ZipFile(ROOT / "library.zip") as z:
            quiet = [r for r in json.loads(z.read("catalog.json")) if r.get("silent")]
        if not quiet:
            return "no instrument that stays silent"
        bells = score("Bells")
        kit = dict(instrument=quiet[0]["id"], name="Grand", notes=[[i, quiet[0]["keys"][0][0], 0.5, 80] for i in range(4)])
        here, song, env = begin("silent", dict(bells, parts=[*bells["parts"], kit]))
        said = f"see {quiet[0]['title']} stays silent. Automusic can’t play it yet."
        run(here, song, f"size 1600 1000\npause 20000\n{said}\ngone Download the recordings?\nsee Grand\nshot {here}/silent.png\ntap OK\nwait 60\ngone stays silent\nkey M\nwait 60\nsee Grand\nclose", env=env)
        plain = here / "plain.json"
        plain.write_text(json.dumps(bells), encoding="utf-8")
        run(here, plain, "size 1600 1000\npause 20000\ngone stays silent\nclose", env=env)
        sound = [Path(f"{f}.listen1").read_bytes()[64:] for f in (song, plain)]
        assert sound[0] == sound[1] and any(sound[0]), "The other parts changed"
        alone = here / "alone.json"
        alone.write_text(json.dumps(dict(bells, parts=[kit])), encoding="utf-8")
        run(here, alone, f"size 960 600\npause 20000\n{said}\nshot {here}/alone.png\nprobe\nclose", env=env)
        assert not (here / "home").exists()
        return "a part that stays silent"
    with ThreadPoolExecutor(3) as pool:
        return ", ".join(r.result() for r in [pool.submit(f, *a) for f, *a in ((listen,), (edited,), (export, "wav"), (export, "mp4"), (broken,), (silent,))])


class Line:
    """A server on this computer with a slow line that breaks off. It holds the packs of AUTOMUSIC_SAMPLES_URL."""

    def __init__(self, speed=4_000_000, breaks=(), wrong=False, down=0):
        source, asked = Path(os.environ["AUTOMUSIC_SAMPLES_URL"]), []
        self.asked, self.down = asked, down
        line = self

        class Answers(http.server.BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def do_GET(self):
                data = (source / Path(self.path).name).read_bytes()
                if wrong:
                    data = bytes([data[0] ^ 1]) + data[1:]
                begin = self.headers.get("Range")
                start = int(begin[6:-1]) if begin else 0
                asked.append(start)
                self.send_response(line.down or (206 if begin else 200))
                body = b"" if line.down else data[start:]
                if begin and not line.down:
                    self.send_header("Content-Range", f"bytes {start}-{len(data) - 1}/{len(data)}")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                stop = breaks[len(asked) - 1] if len(asked) <= len(breaks) else len(body)
                try:
                    for i in range(0, min(stop, len(body)), 40_000):
                        self.wfile.write(body[i:min(i + 40_000, stop)])
                        time.sleep(40_000 / speed)
                except OSError:
                    stop = 0
                self.close_connection = stop < len(body)

            def log_message(self, *args):
                pass
        self.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Answers)
        self.server.daemon_threads = True
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.url = f"http://127.0.0.1:{self.server.server_port}"


@job
def download(folder):
    """A slow line that breaks off still brings the recordings, and goes on where it stopped. Needs neither curl nor a token."""
    plucked = score("Plucked")
    plucked["parts"] = [dict(plucked["parts"][0], instrument="harpsichord")]
    name = "harpsichord-1.zip"
    whole = (Path(os.environ["AUTOMUSIC_SAMPLES_URL"]) / name).read_bytes()

    def begin(title, line):
        here = folder / title
        here.mkdir()
        song = here / "song.json"
        song.write_text(json.dumps(plucked), encoding="utf-8")
        return here, song, {"AUTOMUSIC_HOME": str(here / "home"), "AUTOMUSIC_SAMPLES_URL": line.url, "PATH": "/nowhere"}

    def arrived(here):
        files = [p.name for p in (here / "home/samples").iterdir()]
        assert files == [name] and (here / "home/samples" / name).read_bytes() == whole, files

    def window():
        line = Line(1_500_000, (900_000, 600_000))
        here, song, env = begin("window", line)
        run(here, song, "size 1600 1000\npause 20000\ntap Download\nwait 250\nsee Downloading recordings\nshot {here}/line.png\ntap Cancel\nwait 60\n"
            "pause 20000\nsee Download stopped. What arrived is kept.\nkey Space\nwait 60\nsee Download the recordings?\ntap Download\npause 40000\nsee The recordings are here.\n"
            "pause 20000\ngone Rendering\nclose", env=env)
        assert line.asked[0] == 0 and len(line.asked) >= 3 and sorted(line.asked) == line.asked and line.asked[1] > 0, line.asked
        arrived(here)
        return f"window went on from {line.asked[1:]}"

    def closed():
        line = Line(1_000_000)
        here, song, env = begin("closed", line)
        run(here, song, "size 1600 1000\npause 20000\ntap Download\nwait 200\nclose", env=env)
        run(here, song, "size 1600 1000\npause 20000\ntap Download\npause 40000\nsee The recordings are here.\nclose", env=env)
        assert line.asked[0] == 0 and line.asked[-1] > 0, line.asked
        arrived(here)
        return "goes on after closing"

    def command():
        line = Line(1_500_000, (400_000,))
        here, song, env = begin("command", line)
        env = dict(environment(here), **env)
        first = subprocess.Popen([CLI, "render", song, "--out", "a"], cwd=here, env=env, stderr=subprocess.PIPE, text=True)
        time.sleep(2)
        first.kill()
        assert "Downloading recordings" in first.stderr.read()
        again = subprocess.run([CLI, "render", song, "--out", "b"], cwd=here, env=env, capture_output=True, text=True, timeout=60)
        assert again.returncode == 0 and "Downloading recordings: " in again.stderr, again.stderr
        assert json.loads(again.stdout) and (here / "b/mix.wav").exists()
        assert line.asked[0] == 0 and line.asked[-1] > 400_000, line.asked
        arrived(here)
        quiet = subprocess.run([CLI, "render", song, "--out", "c"], cwd=here, env=env, capture_output=True, text=True, timeout=60)
        assert quiet.returncode == 0 and "Downloading" not in quiet.stderr
        return f"command went on from {line.asked[1:]}"

    def refused():
        line = Line(20_000_000, wrong=True)
        here, song, env = begin("refused", line)
        result = subprocess.run([CLI, "samples", "fetch", "harpsichord"], cwd=here, env=dict(environment(here), **env), capture_output=True, text=True, timeout=60)
        assert result.returncode == 1 and "different file" in result.stderr, result.stderr
        assert not (here / "home/samples" / name).exists()
        return "a wrong file is refused"

    def offline():
        line = Line(20_000_000, down=503)
        here, song, env = begin("offline", line)
        gate = Gate(here, "gate")
        result = ThreadPoolExecutor(1).submit(
            run, here, song, "size 1600 1000\npause 20000\ntap Download\npause 40000\nsee Try again\nsee 503\n" + gate.step +
            "tap Try again\npause 40000\nsee The recordings are here.\npause 20000\nclose", env=env)
        gate.wait(lambda: setattr(line, "down", 0), result)
        result.result()
        arrived(here)
        return "tries again when the server is back"

    def unpublished():
        line = Line(20_000_000, down=404)
        here, song, env = begin("unpublished", line)
        soon = "These recordings aren’t online yet. Try again in a few days."
        run(here, song, f"size 1600 1000\npause 20000\ntap Download\npause 40000\nsee {soon}\nshot {{here}}/soon.png\nclose", env=env)
        result = subprocess.run([CLI, "samples", "fetch", "harpsichord"], cwd=here, env=dict(environment(here), **env), capture_output=True, text=True, timeout=60)
        assert result.returncode == 1 and soon in result.stderr, result.stderr
        return "says so when recordings aren't online yet"
    with ThreadPoolExecutor(6) as pool:
        return ", ".join(r.result() for r in [pool.submit(f) for f in (window, closed, command, refused, offline, unpublished)])


@job
def words(folder):
    """Words begun and not sent survive closing, and go away once they are sent."""
    pieces = shelf(folder, 2)
    song = pieces / "00.json"
    run(folder, song, "size 1600 1000\npause 8000\nkey R\ntype Half a tho\nclose")
    run(folder, song, "size 1600 1000\npause 8000\nkey R\nwait 30\nsee Half a tho\ntype ught\nkey Enter\nwait 80\nclose")
    remarks = json.loads(subprocess.check_output([CLI, "show", song]))["review"]["remarks"]
    assert [r["text"] for r in remarks] == ["Half a thought"] or sorted(remarks[0]["text"]) == sorted("Half a thought"), remarks
    run(folder, song, "size 1600 1000\npause 8000\nkey R\nwait 30\ngone Half\nclose")
    assert not list(pieces.glob("*.draft"))
    run(folder, "", "size 1600 1000\ntap Write a brief\ntype A slow waltz\nclose")
    run(folder, "", "size 1600 1000\ntap Write a brief\nwait 30\nsee A slow waltz\ntap Save brief…\nfile {here}/brief.md\nwait 80\nclose")
    assert (folder / "brief.md").read_text(encoding="utf-8").strip() == "A slow waltz"
    return "an unfinished remark and a brief were still there"


@job
def order(folder):
    """Next follows the list as it is shown, and a box about the list does not wait behind a song."""
    pieces = shelf(folder, 6)
    for i in (1, 3, 5):
        (pieces / f"{i:02}.json.review.1").write_text(json.dumps({
            "project": PROJECT, "revision": 1, "remarks": [], "approved": False, "version": "",
        }), encoding="utf-8")
    seen = run(folder, pieces / "01.json", "size 1600 1000\npause 8000\nprobe\nclose")[0]
    after = arrows(seen, "Test 01")["next"]
    name = side(folder, pieces, LARGE, "Practice")
    (folder / "other.json").write_text(json.dumps(score("Dropped")), encoding="utf-8")
    run(folder, pieces, "size 1600 1000\n" + press(name) + "wait 100\n" + press(rows(6)(0)) + "pause 8000\nsee Test 01\n" + press(after) + "pause 8000\nsee Test 03\n"
        + press(after) + "pause 8000\nsee Test 05\n" + press(after) + "pause 8000\nsee Test 01\nclose")
    run(folder, pieces, "size 1600 1000\nkey Ctrl K\ntype New project\nkey Enter\nwait 60\nsee What is it called?\nfile {here}/other.json\npause 8000\nsee Dropped\nback\nwait 60\ngone What is it called?\nclose")
    return "next stays in the project, the open box is gone"


def where(error):
    line = traceback.extract_tb(error.__traceback__)[-1]
    return "" if line.name == "run" else f"line {line.lineno}, {line.line} "


def each(f, tasks):
    tasks = list(tasks)
    with ThreadPoolExecutor(min(6, len(tasks))) as pool:
        results = [(t, pool.submit(f, t)) for t in tasks]
        problems = []
        for task, result in results:
            try:
                result.result()
            except Exception as error:
                problems.append(f"{task if not isinstance(task, tuple) else ' · '.join(str(x) for x in task if not isinstance(x, (Path, tuple)))}: {where(error)}{error}")
    assert not problems, f"{len(problems)} of {len(tasks)} failed\n" + "\n\n".join(problems[:8])


def main(chosen):
    failed = 0
    for name in chosen or JOBS:
        began = time.perf_counter()
        with tempfile.TemporaryDirectory(prefix="walk-") as folder:
            try:
                said = JOBS[name](Path(folder))
                print(f"{name}: {said} ({time.perf_counter() - began:.0f} s)", flush=True)
            except Exception as error:
                failed += 1
                print(f"{name} FAILED after {time.perf_counter() - began:.0f} s\n{type(error).__name__}: {where(error)}{error}", flush=True)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
