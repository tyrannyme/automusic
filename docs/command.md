# The command

`automusic` is the window and a command in one. With a word such as `render` after it, it works without a window. No command plays sound or opens anything.

```sh
automusic guide              # a two-bar song and the first commands
automusic guide writing      # a whole song, and how to write one
automusic list celesta       # instruments that fit a name, a family or a kind of sound
automusic inspect song.ts    # length, parts, notes and warnings, without rendering
automusic render song.ts     # a new take: the mix, the score and its measurements
automusic video song.ts lights.mp4 --4k
```

`automusic --help` lists the rest, and `automusic render --help` explains one. Each prints one JSON object. Messages go to stderr, and a failure says what to do next. Nothing replaces a file of yours.

## With an agent

`automusic mcp` is an MCP server over stdio. Point your agent's client at it:

```json
{ "mcpServers": { "automusic": { "command": "automusic", "args": ["mcp"] } } }
```

Each tool takes the words that would follow the command, for example `inspect` with `{"args": ["song.ts", "--end", "2"]}`. The server reads and writes files with your permissions, so connect only an agent you trust with them.

Leave the window open while the agent works. What you mark there is what `automusic wait` hands to the agent, and its answers show up beside your notes. [The window](window.md#for-the-agent) has the details.

## Writing a song

Songs are TypeScript, run by a small runner inside Automusic that has no files and no network. JSON in [the piece format](format.md) and MIDI files work too.

Save the output of `automusic guide types` as `automusic.d.ts` beside your song, and your editor completes instrument names and pitches.

Notes count in beats, and a beat is a quarter note. Passages such as `--start`, `--end` and `--at` count in seconds. A full take has three more seconds for the last notes to ring.

## Recordings

Most instruments are recordings. Automusic downloads each one the first time a song needs it, checks it, and keeps it. [Where they come from](sources.md) lists them all.

```sh
automusic samples list            # what is on this computer
automusic samples fetch piano     # get some ahead of time
```

`list` searches the built-in instruments and the extra ones, and says how big each download is and whether it’s here already. Some of the extra ones are collections, and each instrument in them has a name of its own, such as `war-tuba/solo`. The plain name [plays one of them](sources.md#what-the-plain-names-play).

`automusic instruments war-tuba/solo` shows the pitches it plays, the keys that change how it plays and the controllers you can turn.

## Settings

| Variable | |
| --- | --- |
| `AUTOMUSIC_HOME` | The folder for the recordings. Without it: `~/.cache/automusic` on Linux, `%LOCALAPPDATA%\automusic` on Windows, `~/Library/Caches/automusic` on a Mac (or `~/.cache/automusic`, if it’s there from before) |
| `AUTOMUSIC_SAMPLES_URL` | A folder or web address that has the recordings, in place of GitHub |
| `AUTOMUSIC_FFMPEG` | Another FFmpeg for films and MP3. A small one comes with Automusic |
