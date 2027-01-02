<p align="center"><img alt="Automusic. Make music with your AI agent. Two panels show First Atmosphere as strands of light and as notes grouped by part." src="assets/banner.png"></p>

<p align="center">
  <a href="https://automusic.tyranny.me"><picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/site-automusic.tyranny.me-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;logo=googlechrome&amp;mode=dark"><img alt="Website" src="https://shieldcn.dev/badge/site-automusic.tyranny.me-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;logo=googlechrome&amp;mode=light"></picture></a>
  <a href="LICENSE"><picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/license-MIT-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;mode=dark"><img alt="MIT license" src="https://shieldcn.dev/badge/license-MIT-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;mode=light"></picture></a>
  <a href="songs/LICENSE"><picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/songs-CC0-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;logo=creativecommons&amp;mode=dark"><img alt="Songs under CC0" src="https://shieldcn.dev/badge/songs-CC0-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;logo=creativecommons&amp;mode=light"></picture></a>
  <a href="https://blood-lang.org"><picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Blood-0.0.30-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;mode=dark"><img alt="Written in Blood 0.0.30" src="https://shieldcn.dev/badge/Blood-0.0.30-71717A.svg?variant=secondary&amp;size=sm&amp;font=geist&amp;mode=light"></picture></a>
</p>

Automusic is a desktop app and a command for making music with an AI agent. Your agent writes a song. As you listen, each note lights up. Click a violin note and write “Softer here, so the harp comes through.”

It’s free and runs on your computer. [Bring your own agent](#connect-your-agent).

[Watch and listen at automusic.tyranny.me](https://automusic.tyranny.me)

![A song in Automusic's window, drawn as coloured strands, with one violin note marked and a remark beside it](assets/remark.webp)

## Working on a song

- **Leave a remark.** Click one note, mark a stretch of the song or pick a whole part. Your agent gets the notes along with your words, so it knows where “here” is.
- **Hear it both ways.** The answer appears in the same window. **Before** and **After** play at the same loudness. Choose **Keep** or **Try again**.
- **Change it by hand.** Edit the notes, parts, instruments, tempo, levels or room. Automusic saves as you go. Undo still works after you close the app and open it again.
- **Pick an instrument.** The 113 built-in instruments include a concert grand, a string orchestra, guitars, drum kits and synths. Search [125 more](https://github.com/tyrannyme/instruments) with a word like “choir” or “celesta”.
- **Make a film.** Each note is a strand of light. Export the lights and sound together as an MP4 at 60 frames a second, in 1080p or 4K.
- **Work with files.** Each song is one TypeScript file. Import or export MIDI, or save the mix as WAV or MP3.

![The agent's answer in the window, with Before, After, Try again and Keep](assets/answer.webp)

## Install

Download the file for your computer from the [latest release](https://github.com/tyrannyme/automusic/releases/latest).

| System | File | Needs |
|---|---|---|
| **Windows** | `Automusic-Setup.exe` | 64-bit Windows |
| **Linux** | `Automusic-x86_64.AppImage` | 64-bit Intel or AMD, glibc 2.35 or newer |
| **Mac** | `Automusic-arm64.dmg` | Apple silicon, macOS 15 or newer |

There’s nothing else to install and nothing to sign up for. The packages are unsigned, so Windows and macOS will stop you the first time you open Automusic.

- **Windows** — Choose **More info**, then **Run anyway**.
- **Linux** — Make the AppImage executable and open it.
- **Mac** — Drag Automusic to Applications and open it. When you see **Not Opened**, choose **Done**. Go to **System Settings → Privacy & Security** and choose **Open Anyway**.

## Five songs to try

![Automusic's first screen with its five songs](assets/songs.webp)

| Song | Length | Parts |
|---|---|---|
| [First Atmosphere](songs/air.ts) | 2:27 | 10 |
| [Crown of Lead](songs/crown-of-lead.ts) | 3:09 | 27 |
| [Kitchen Floor](songs/kitchen-floor.ts) | 2:17 | 7 |
| [Powder Room](songs/powder-room.ts) | 2:01 | 7 |
| [Last One on the Shelf](songs/last-one-on-the-shelf.ts) | 2:10 | 3 |

You can play all five without downloading anything else. They’re [CC0](songs/LICENSE), so you can put them in your game or use them for anything else.

To write for an instrument or change its notes, you’ll need its recordings. Automusic shows you the download size and asks first. It downloads the recordings once and keeps them on your computer. Most take 1 to 50 MB. The concert orchestra takes 468 MB.

## Connect your agent

Automusic doesn’t come with an agent. If yours uses MCP, add this to its MCP settings.

```json
{
  "mcpServers": {
    "automusic": { "command": "automusic", "args": ["mcp"] }
  }
}
```

Try asking your agent for a song.

> Write some music for my game’s title screen. Start with the harp on its own. Let the strings come in the second time around.

Open the song in Automusic and listen. If the strings come in too loud, mark those first few notes and tell your agent. You’ll hear both versions in the app before you decide which to keep.

If your agent uses the command line instead, ask it to run `automusic guide` to learn the commands.

Only connect agents you trust. They can read and write files with your permissions.

## Use the command

```sh
automusic guide writing  # Read how to write a song
automusic list bell  # Find instruments matching “bell”
automusic render song.ts  # Make a mix of the song
automusic video song.ts lights.mp4 --4k  # Make a 4K film of the song
```

The Windows installer adds `automusic` to your `PATH`. On Linux, Automusic adds it the first time you open the app. See the [command guide](docs/command.md) for more.

![Crown of Lead as a film](assets/film.webp)

## Documentation

- [Using the window](docs/window.md)
- [Using the command line](docs/command.md)
- [How to write a song file](docs/format.md)
- [Where the recordings come from](docs/sources.md)
- [Building Automusic](docs/building.md)

## License

Automusic is available under the [MIT licence](LICENSE). The five songs are [CC0](songs/LICENSE). The [recordings](docs/sources.md) and [libraries](THIRD_PARTY.md) have their own licences.

Made by [Tyranny](https://tyranny.me).
