# List the commands
default:
    @just --list

# Build the program on Linux
build:
    engine/tools/build

# Open the window: just window, or just window song.ts
window *args:
    engine/build/automusic {{args}}

# Go through the window as a person would, without opening one: just walk, or just walk exits film
walk *jobs:
    AUTOMUSIC_WINDOW=engine/build/automusic python3 engine/walk.py {{jobs}}

# Check editing, remarks and saving in the window, and a film. Needs NumPy, SciPy and FFmpeg
check:
    AUTOMUSIC_WINDOW=engine/build/automusic python3 engine/window_check.py
    AUTOMUSIC_WINDOW=engine/build/automusic python3 engine/video_check.py

# Render the five songs into a new folder, ready to be packed. Gets their recordings first, 620 MB
songs out:
    engine/build/automusic samples fetch acoustic-guitar amber-tines cabinets church cloud-glass concert electric-bass electric-guitar freepats-choir freepats-church-organ freepats-tubular-bells harpsichord jazz-kit neural-players orchestra rock-kit slow-tide solo-viola vibraphone voice-oohs >/dev/null
    engine/tools/examples "$(realpath engine/build/automusic)" "$(realpath -m {{out}})"
