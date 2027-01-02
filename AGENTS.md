# Working on Automusic

Automusic is one program in [Blood](https://blood-lang.org): a window where a person listens, and a command that an agent writes music with. [docs/building.md](docs/building.md) says how to build and check it.

## Where things are

| | |
| --- | --- |
| `engine/studio` | The music: songs, instruments, rooms, mixing, MIDI, remarks, the command and the MCP server |
| `engine/window` | The window, the lights and the films |
| [`engine/VOICES.md`](engine/VOICES.md) | How the player that follows SFZ maps is built, and how an instrument in a collection gets a name |
| `engine/writing` | What a song can import, and the guide an agent reads |
| `engine/recordings` | Which packs exist, and which file in each is which note |
| `engine/tools` | What builds and lays out the program |
| `engine/walk.py` and the `_check.py` files | The checks |
| `site` | The website. [docs/site.md](docs/site.md) says how to show it and put it online |
| `songs` | The five songs that come with it, and the score of The Singing Lesson. All CC0 |

## Rules

- **The sound doesn't change by accident.** The same song gives the same samples on every computer. Random choices come from seeds made of the note itself. Keep the order of operations and the number types in signal code: `x *= gain` and `x = x * gain` can round differently.
- **Nothing replaces a person's file**, plays a sound or opens a window by itself.
- Commands print one JSON object on stdout and everything else on stderr. Errors say what to do.
- A published recording never changes. A new one gets a new file name.

## NEVER work around the kit

**Never edit, patch, override, rewrite or rebuild any part of Auto Blood or Autobody inside an app. Not in the code, not in the build script, not in a test, not "just for now". There are no small exceptions.**

Something is missing, wrong, awkward or slow? **Stop. Ask for it.** Say what the person wants to do, what's missing, and the smallest example. Work on something else until it arrives.

- **A workaround is a bug, even when it works.** It breaks with the next kit, it hides the fault from everyone who could fix it, and three other apps hit the same wall.
- **"It was only one line" is not a reason.** One line is the easiest thing to ask for.
- **Asking is not a delay or a failure. Hiding a workaround is.** Found one, yours or anyone's? Report it and take it out.
- **Only the app's own work belongs to the app:** what no other tool could ever want.

The kit’s `tools/whole` checks this on every build. A copy that fails it isn't handed to anyone.
