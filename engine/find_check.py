"""The search over all instruments, on the command line and over MCP.

Run with AUTOMUSIC_CLI naming the program. No recordings are needed.
"""

import json
import os
import subprocess
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
WRONG = "Automusic doesn't play this one right yet."
SILENT = "Automusic can't play this one yet, so it stays silent."
# What someone types, what has to be among the first ten, and the built-in
# ones that have to come before it.
CASES = {
    "celesta": ["mustel"],
    "celeste": ["mustel"],
    "rhodes": ["jrhodes-gm", "amber-tines"],
    "Rhodes piano": ["jrhodes-gm"],
    "choir": ["freepats-choir", "legato-vocal", "voice-oohs", "spectmorph-voices"],
    "choirs": ["legato-vocal", "voice-oohs"],
    "voice": ["voice-oohs", "legato-vocal"],
    "a human voice": ["voice-oohs"],
    "organ": ["freepats-drawbar-organ", "freepats-church-organ"],
    "hammond": ["freepats-drawbar-organ"],
    "drums": ["rock-kit", "jazz-kit"],
    "drum kit": ["rock-kit"],
    "strings": ["solo-violin", "violins", "cellos"],
    "fiddle": ["solo-violin"],
    "electric piano": ["jrhodes-gm", "amber-tines"],
    "music box": ["sardin-music-box"],
    "jazz guitar": ["shinyguitar"],
    "banjo": ["ganjo"],
    "piano": ["piano", "felt-piano", "meta-piano"],
    "bell": ["bell-synth"],
    "mustel": ["mustel"],
    "soprano": ["spectmorph-voices/soprano"],
    "growls": ["272-merry-orks/growls"],
    "tuba": ["tuba", "war-tuba/solo"],
    "harp": ["vsco-2-ce/harp"],
    "sitar": ["sitar-and-strings/sitar"],
    "guzheng": ["xsxb/guzheng"],
    "spiccato": ["vsco-2-ce/cello-ensemble-spiccato"],
    "harmonica": ["vcsl/harmonica-hohner-special20-c-normal"],
    "saxophone": ["weresax", "bear-sax"],
    "brushes": ["swirly-drums/basic-kit", "unruly-drums/kit-brushes"],
    "bagpipes": ["squidpipes"],
}


def call(binary, *args, status=0, **env):
    r = subprocess.run(
        [binary, *args], capture_output=True, text=True, timeout=30, env={**os.environ, **env}
    )
    if r.returncode != status:
        raise ValueError(f"{args}: {r.returncode} {r.stderr[:300]}")
    return json.loads(r.stdout) if status == 0 else r.stdout + r.stderr


def call_text(binary, *args):
    return subprocess.run([binary, *args], capture_output=True, text=True, check=True).stdout


def over_mcp(binary, calls, **env):
    messages = [
        dict(
            jsonrpc="2.0",
            id=0,
            method="initialize",
            params=dict(
                protocolVersion="2025-06-18",
                capabilities={},
                clientInfo=dict(name="check", version="1"),
            ),
        ),
        dict(jsonrpc="2.0", method="notifications/initialized"),
    ]
    for i, (name, args) in enumerate(calls, 1):
        params = dict(name=name, arguments=dict(args=args))
        messages.append(dict(jsonrpc="2.0", id=i, method="tools/call", params=params))
    r = subprocess.run(
        [binary, "mcp"],
        input="".join(json.dumps(m) + "\n" for m in messages),
        capture_output=True,
        text=True,
        timeout=60,
        check=True,
        env={**os.environ, **env},
    )
    return [json.loads(line)["result"] for line in r.stdout.splitlines()][1:]


def run(binary):
    catalog = json.loads((ROOT / "catalog.json").read_text("utf-8"))["instruments"]
    packs = {i["name"]: i["packs"] for i in catalog}
    own = set(packs)
    with zipfile.ZipFile(ROOT / "library.zip") as z:
        extra = {r["id"]: r for r in json.loads(z.read("catalog.json"))}
        files = json.loads(z.read("release.json"))["packs"]
    assert len(extra) == 125 and set(extra) == set(files) and not own & set(extra)
    # The instruments of a collection that have a name of their own, and the writer knows them too.
    alone = {f"{r['id']}/{m['id']}": m for r in extra.values() for m in r.get("members", [])}
    assert sorted(alone) == json.loads((ROOT / "library.json").read_text("utf-8"))["members"]
    extra |= alone
    with TemporaryDirectory() as home:
        env = dict(AUTOMUSIC_HOME=home)
        answers = []
        for words, wanted in CASES.items():
            found = call(binary, "list", *words.split(), **env)
            answers.append(found)
            rows = found["instruments"]
            names = [r["name"] for r in rows]
            missing = [n for n in wanted if n not in names]
            if missing:
                raise ValueError(f"list {words}: {missing} not in {names}")
            assert len(rows) <= 20 and len(json.dumps(found)) < 7000
            # Built-in ones first, the ones that don't play right last, and each says what it is.
            kinds = [extra.get(n, {"wrong": -1}).get("wrong", False) for n in names]
            assert kinds == sorted(kinds), (words, names)
            for row in rows:
                assert row["about"]
                assert row.get("caution", "") == extra.get(row["name"], {}).get("caution", "")
                if row["name"] in extra:
                    assert row["title"] == extra[row["name"]]["title"]
                    assert row["download"].endswith(("MB", "GB")) and row["here"] is False, row
                else:
                    assert ("download" in row) == ("here" in row) == bool(packs[row["name"]]), row
            # instruments answers any word that isn't a name the same way.
            if len(words.split()) == 1 and words not in own | set(extra):
                assert call(binary, "instruments", words, **env) == found
        for i, answer in enumerate(
            over_mcp(binary, [("list", words.split()) for words in CASES], **env)
        ):
            assert answer["structuredContent"] == answers[i]
        # Everything can be reached page by page, each once.
        seen, at = [], 0
        while True:
            page = call(binary, "list", "--limit", "50", "--offset", str(at), **env)
            seen += [r["name"] for r in page["instruments"]]
            at += 50
            if not page["omitted"]:
                break
        assert len(seen) == len(set(seen)) and own | set(extra) == set(seen)
        # A name leads to its range, without a download.
        about = call(binary, "instruments", "mustel", **env)
        assert about["midi_keys"][-1] == [60, 108] and about["keys"][-1] == "C4 to C8", about
        assert call(binary, "instruments", "jrhodes-gm", **env)["midi_range"] == [21, 108]
        # What agents stumbled over: sections, a name that isn't there, keys without recordings.
        first = [
            r["name"] for r in call(binary, "list", "string", "orchestra", **env)["instruments"]
        ]
        assert first[:3] == ["violins", "violas", "cellos"], first
        said = call(binary, "list", "flute", "section", status=1, **env)
        assert "Try instruments flute:" in said, said
        said = call(binary, "list", "tabla", status=1, **env)
        assert "closest name is tuba" in said and "If that isn't it" in said, said
        sitar = call(binary, "instruments", "sitar-and-strings/sitar", **env)
        assert sitar["range"] == ["C0", "C7"] and sitar["recorded"] == ["C2", "G5"], sitar
        assert all(call(binary, "instruments", "concert-harp", **env)["options"].values())
        # Every one can be described. What doesn't play as it should says so there,
        # when a piece uses it, and in the documentation.
        for one in list(extra)[::9]:
            call(binary, "instruments", one, **env)
        sources = (
            (ROOT.parent / "docs/sources.md")
            .read_text("utf-8")
            .split("## What the plain names play")[1]
        )
        for one, row in extra.items():
            caution = row.get("caution", "")
            silent = row.get("silent", False)
            assert (caution == SILENT) == silent, one
            assert (silent or caution.endswith(WRONG)) == row.get("wrong", False), one
            assert (f"| {one} | {caution} |" in sources) == bool(caution), one
        for one in ("war-tuba", "vsco-2-ce", "sitar-and-strings", "jsteel", "mustel"):
            caution = extra[one].get("caution", "")
            assert call(binary, "instruments", one, **env).get("caution", "") == caution
            piece = Path(home, one + ".json")
            notes = [[0, extra[one]["keys"][0][0], 1, 80]]
            part = dict(instrument=one, notes=notes)
            piece.write_text(json.dumps(dict(format=1, parts=[part])), "utf-8")
            told = json.dumps(call(binary, "check", str(piece), **env))
            assert (caution != "") == (json.dumps(caution)[1:-1] in told and caution != ""), told
        # Keys that choose how it plays and the controllers of its map are described, and no fault.
        about = call(binary, "instruments", "war-tuba/solo", **env)
        assert about["switch_keys"] == ["C1", "C#1", "D1"], about
        assert dict(cc=1, name="Sus dynamics", starts=63) in about["controllers"], about
        part = dict(
            instrument="war-tuba/solo", notes=[[0, 26, 1, 80], [1, 40, 1, 80]], cc=[[0, 1, 90]]
        )
        piece.write_text(json.dumps(dict(format=1, parts=[part])), "utf-8")
        told = json.dumps(call(binary, "check", str(piece), **env))
        assert "outside" not in told and "controllers" not in told, told
        # A piece with one that can't be played yet checks, says so, and needs nothing for it.
        quiet = [one for one, row in extra.items() if row.get("silent")]
        for one in quiet:
            notes = [[0, extra[one]["keys"][0][0], 1, 80]]
            part = dict(instrument=one, notes=notes)
            piece.write_text(json.dumps(dict(format=1, parts=[part])), "utf-8")
            assert SILENT in json.dumps(call(binary, "check", str(piece), **env)), one
            away = dict(env, AUTOMUSIC_SAMPLES_URL=str(Path(home, "nowhere")))
            assert "Nothing sounds here" in call(binary, "render", str(piece), status=1, **away), (
                one
            )
        if quiet:
            told = call(binary, "audition", quiet[0], status=1, **env)
            assert SILENT in told, told
        assert "automusic list" in call_text(binary, "help", "list")
        # What isn't there says where to look.
        text = call(binary, "instruments", "toy piano", status=1, **env)
        assert "meta-piano" in text or "felt-piano" in text, text
        assert "list" in call(binary, "list", "zzzz", status=1, **env)
        assert "list WORD" in call(binary, "samples", "list", **env)["more"]
        assert "list WORD" in call(binary, "instruments", **env)["more"]
        guide = subprocess.run([binary, "guide"], capture_output=True, text=True, check=True).stdout
        assert f"{len(extra)} more" in guide and "list WORD" in guide
        # One is here once its files are.
        folder = Path(home, "samples")
        folder.mkdir()
        for f in files["mustel"]:
            with open(folder / f["name"], "wb") as out:
                out.truncate(f["bytes"])
        assert call(binary, "list", "celesta", **env)["instruments"][0]["here"] is True
    print(json.dumps(dict(searches=len(CASES), instruments=len(seen))))


if __name__ == "__main__":
    run(Path(os.environ["AUTOMUSIC_CLI"]))
