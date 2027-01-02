# Building Automusic

On x86-64 Linux, one command builds the program from this folder and what it downloads:

```sh
just build
```

It prints where the program is. `just window` opens it, and `engine/build/automusic guide` shows the command.

## What you need

- [Blood](https://blood-lang.org) 0.0.30. If you have another version, add this one with `blood toolchain install 0.0.30`.
- [just](https://just.systems)
- Fedora: `sudo dnf install clang lld cmake gcc gcc-c++ make patch curl unzip binutils python3 tar xz bzip2 zstd perl-Digest-SHA`
- Ubuntu, Debian: `sudo apt install clang lld cmake gcc g++ make patch curl unzip binutils python3 tar xz-utils bzip2 zstd perl`
- For the window: Wayland or X11, and a Vulkan driver

## What it downloads

Each file is pinned by its SHA-256 and kept, so later builds need no network.

| | From |
| --- | --- |
| [Auto Blood](https://github.com/tyrannyme/auto-blood), the parts the window is made of | its release, named in [`engine/kit.lock`](../engine/kit.lock) |
| The TypeScript runner | the same release |
| mpg123, libogg, libvorbis and XZ, which read the recordings | their own projects |
| wgpu, which draws | its GitHub release |
| The Ubuntu 22.04 libraries the program is linked against, so that it runs there too | Ubuntu |

`AUTOMUSIC_DOWNLOADS=FOLDER just build` takes the first two from a folder.

## Checks

```sh
just walk     # every button, menu and way out, off screen
just check    # the search, editing, remarks, saving and a film. Needs NumPy, SciPy and FFmpeg
```

Both need a graphics card. They use pieces of their own in a temporary folder, and open no window and play no sound.

## Installers

An installer holds the program, its libraries, the five songs already rendered, and a small FFmpeg.

1. `just songs build-songs` renders [the five songs](../songs) that come with the app and packs every part without loss. It downloads the recordings they need and wants NumPy and FFmpeg.
2. Get the `auto-ffmpeg-film` archives from the Auto Blood release into one folder.
3. Lay it all out with [`engine/tools/stage`](../engine/tools/stage), and pack that folder with `just package` in the kit. [The kit's guide](https://github.com/tyrannyme/auto-blood/blob/main/docs/packaging.md) explains packing.
   - For Windows, [`engine/tools/windows-libs`](../engine/tools/windows-libs) makes the decoders on a Windows PC you reach over ssh, and the kit finishes the program there.
   - For a Mac with Apple silicon, [`engine/tools/mac`](../engine/tools/mac) gathers everything in one folder. `./make` in it does the rest on the Mac.
4. `python3 engine/package_check.py Automusic-x86_64.AppImage` tries the finished file the way a new computer meets it: an empty home, no recordings and no network.

FFmpeg and mpg123 ask that their source comes along. Put `auto-ffmpeg-film-source` and `mpg123-1.32.3.tar.bz2` beside the installers.
