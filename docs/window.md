# The window

`automusic` opens the list of your pieces, and `automusic song.ts` opens one. You can also drop in a song, a JSON score, a MIDI file or a take folder. Start with an empty piece, with a piano, or write a brief for your agent.

**Ctrl K finds everything:** commands, parts, sections and pieces.

## Listen

| | |
| --- | --- |
| Space | Play and pause |
| Home | Back to the start |
| Click the waveform | Go there |
| L | Hear it as a loop, without a seam |
| A, B | Switch between two versions at the same moment, equally loud |
| M | The mixer: level, pan, mute and solo of every part |

Each part is a string, and it lights up when it plays. A piece opens at once. If its mix isn't made yet, you hear a short preview first.

## Say what to change

Pause, or press R while it plays. Click a string where you hear it, type what you want and press Enter.

- Click more notes while you type to add them.
- Drag across notes for a stretch, or Shift-drag for all parts.
- Choose between one moment, a range and the whole piece, and between one part and all.
- Q lists your remarks. The numbered pins lead to each.

When your agent answers, C switches between before and after. **Keep** takes the change, and **Try again** sends it back. Ctrl Enter approves the piece.

The window can stay open all the while. It notices when a song changes.

## Change it yourself

Click a part to see its notes. Drag a note or its right edge, double-click to add one, and scroll for higher and lower pitches. The part's instrument, level and pan are there too.

Every change is saved as you make it, and closing never asks. Ctrl Z and Ctrl Shift Z undo and redo, also after a restart. **Restore original** goes back to the song as it was written. Ctrl S writes a copy.

## Take it out

Ctrl E writes a WAV. The menu also has MIDI and video. A film shows the lights with the song, at 60 frames a second in 1080p or 4K. Go on working while it's made. If you cancel it or close the window, nothing half-finished stays behind.

## For the agent

```sh
automusic wait song.ts request                # sleeps until there is a remark, then describes it
                                              # now change request/draft.ts
automusic answer song.ts 1 request/draft.ts comparison "I softened the high note."
automusic reply song.ts 1 "Only this bar, or the whole verse?"
automusic show song.ts                        # remarks, replies and approval
```

- `wait` also takes a folder, and then listens for all its songs. Use its `song` and `number` in the answer, and a new folder for each request.
- It gives the marked notes as `notes`, what sounds around them as `context_only`, and clips of up to 12 seconds to listen to.
- `answer` compares every note and setting. If something outside the mark changed on purpose, say why in one more argument at the end.
- Leave the `.origin` file beside the draft. It keeps an old draft from undoing a newer choice.
- Only the person approves. A changed song loses its approval.

Over MCP the tools take the same words. `automusic guide writing` has the whole way of working.

## Files beside a song

Take these along when you move a song:

| | |
| --- | --- |
| `.work`, `.edit.…` | Your changes, and every step of undo |
| `.review.1`, `.review.2` … | Remarks, replies and approval. Each new number is a complete copy |
| `.answer.…` | The agent's answers, with the clips from before and after |

`.listen1` and `.lights1` hold the finished mix and the lights. Automusic makes them again when they're gone.
