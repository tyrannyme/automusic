# Writing a song in Automusic

Save one TypeScript file. Import the built-in music vocabulary and export the piece. The part names, sections and bar numbers are the ones you see in the window.

**Rain on the Ferry** · 20 lines · two built-in synths · 27 seconds plus three seconds of decay

```ts
import { song, type Phrase } from "automusic"
const piece = song("Rain on the Ferry", { bpm: 80, bars: 9, seed: 17 })
const glass = piece.part("Drops", "bell-synth", { pan: 14 })
const air = piece.part("Water", "pad-synth", { gain: -6, pan: -12 })
const ripple: Phrase = [
  [0, "A4", 0.5, 68], [0.75, "E5", 0.25, 45],
  [1.5, "C5", 1, 56], [3, "B4", 0.5, 42],
]
piece.section(1, "Leaving")
piece.section(5, "Far bank")
for (let bar = 1; bar <= 8; bar++) {
  const up = [0, 5, 0, 7][(bar - 1) % 4]
  const bed = air.bar(bar)
  bed.chord(["A3", "C4", "E4"], 3.9, { transpose: up, roll: 0.04 })
  const drops = glass.bar(bar)
  drops.phrase(ripple, { transpose: up, softer: bar > 4 ? 12 : 0 })
}
air.bar(9).chord(["A3", "C4", "E4", "B4"], 4, { velocity: 42 })
glass.bar(9).note("A4", 2, 49)
export default piece
```

**Write where you hear it.** Bars count from 1. Within a bar, offsets and lengths are in quarter notes. In a phrase each row gives offset, pitch, length and velocity. Write `glass.bar(6).at(1.5).note("D5", 1, 54)` or use `glass.beat(21.5)` for the same position in 4/4. Rolls spread attacks in beats and keep a common end.

**Change one return.** Replace the phrase call inside the loop to change the third note only in bar 5.

```ts
drops.phrase(ripple, {
  transpose: up, softer: bar > 4 ? 12 : 0,
  change: bar === 5 ? { 3: { pitch: "D5", velocity: 38 } } : {}
})
```

Rows count from 1. Each override can set pitch (final, after transposition), offset, length, velocity (before softer) or skip. The original phrase stays intact. softer lowers every velocity by that much, and velocity gives every note the same one. Put a condition on softer or transpose to vary an entire return.

**Hear and revise.** Save the first example as rain.ts. Use the command name on your machine. MCP uses the same commands with an array of argument strings, including create NEW.ts SOURCE where SOURCE is one string.

    automusic inspect rain.ts --start 13.125 --end 13.2
    automusic render rain.ts --out first
    automusic show rain.ts
    automusic change rain.ts --at 13.125 --part 1

The mix is first/mix.wav. Render adds three seconds of decay. For an exact cut use --end 30. Time arguments are seconds. Show includes the listener's review and matching locations in remark order. Change points to the source call (line 16, bar 5, offset 1.5, row 3). If a function of yours writes the note, called_from has the lines that called it. Edit your file and render into a new folder. Use reply rain.ts 1 "Changed the third note" to answer remark 1. Only the listener approves.

**Sound and timing.** Run list piano to search by name, family or kind of sound, and instruments bell-synth for the range and details. Extra instruments work like built-in ones and download at the first render. Some have switch_keys, short notes that change how the next ones play, and controllers for .cc. Use MIDI 0–127 or names such as C4, Bb3 or F#5. Velocity runs from 1 to 127 and is 64 if left out. Part gain is dB and pan runs from -100 to 100. Song options include meter (default [4,4]), room (0–1, default 0.24), reverb ("hall", "live-room", "church" or "church-near"), mix and master. Define piece.tempo(5, 84) before writing the notes. A tempo starts with a whole bar. Use glass.bar(2).pedal(true), .pedal(false), .expression(90) or .cc(1, 64) at a position. Expression goes from 0 to 127. It is 127 until the first value you set, then moves in straight lines from one value to the next. Use glass.ride(3.5, -2) for seconds and dB. Techniques such as bend and slide, the fifth phrase field or fourth note argument, are only for lead-guitar in the rock mix. For small repeatable variations add humanize: { ms: 9, velocity: 2 } to phrase options. Song seed, part name and starting beat determine variation.

**Tide Glass** (C2–C6) starts as a pluck. The glass around it bends away from the note while the string stays in tune. Play harder for a brighter attack. Put these lines before `export default piece` in the first example.

```ts
const tide = piece.part("Shore", "tide-glass")
tide.bar(1).cc(74, 90)
tide.bar(1).cc(1, 0)
tide.bar(1).note("A3", 4, 74)
tide.bar(1).at(2).cc(1, 127)
```

CC74 moves the pick towards the bridge for the next attack. CC1 sets how far the glass bends, even after a pluck. Both run from 0 to 127. Leave them out for a middle pick position and full bend.

**Lung Flute** (G2–A5) has a low reed buzz and a breathy upper register. Try it as a quiet answering melody. CC1 controls breath and CC74 changes the shape of the mouth, both from 0 to 127. Move either during a note.

```ts
const lung = piece.part("Breath", "lung-flute")
lung.bar(1).cc(74, 90)
lung.bar(1).cc(1, 32)
lung.bar(1).note("G3", 3, 72)
lung.bar(1).at(1.5).cc(1, 127)
```

Save the output of `guide types` as automusic.d.ts beside your song for pitch, instrument and technique suggestions. Use one self-contained file. The built-in TypeScript runner strips types. It has no file or network access. Keep the request below 8 MiB and result below 16 MiB, within 256 MiB of heap and four seconds of execution. Format 1 JSON also opens directly. To keep a fixed performance from an older trusted score use convert old.py new.ts. That command executes the original and reports what it could carry over.

## Listen for a remark

Run `automusic wait song.ts request-1`. It sleeps until there's an unanswered
remark. Read the returned part, note names, line, bar and phrase row. Listen
to with.wav and, for a part selection, without.wav. Use `notes` for marked attacks and `context_only` to hear
how they fit. The listening clip includes up to a bar on either side and
lasts at most 12 seconds. Its boundaries do not extend the mark. The times in the note list refer to the full song.
Subtract spot.start for the position in the clip.

If “from here” could mean either the selected bars or the rest of the
piece, use `reply` to ask which. Edit only the returned draft. For softer
playing, reduce attack velocity or change expression (CC11). Bring the
curve back to its previous value at the end of the selection. Prefer a one-return change like the example
above. Then run `automusic answer song.ts 1 request-1/draft.ts comparison-1 "I lowered the last note and played it softer."`
using the returned remark number. This compares all notes and rejects changes
to settings or other parts of the arrangement. If the listener asked for an
edit elsewhere, give the reason as a final quoted argument. The listener sees
the exception. Listen to before.wav and after.wav, the same matched files
the listener gets. Only Keep changes the song. Wait again with a fresh folder.
Use reply for conversation, and answer for a musical change.
