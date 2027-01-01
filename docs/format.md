# The piece format

A piece is a JSON file. The window saves one, and every take holds one as `piece.json`. This is format 1.

```json
{
  "format": 1,
  "title": "Cloud ladder",
  "tempo": [[0, 714286]],
  "meter": [[0, 3, 4]],
  "parts": [
    {
      "name": "Tune",
      "instrument": "clarinet",
      "gain": -2,
      "pan": 12,
      "notes": [[0, 69, 1.5, 70], [1.5, 72, 0.5, 64], [2, 76, 1, 74]]
    }
  ]
}
```

Only `format` and `parts` are required. A piece with another `format` number is refused.
Fields that Automusic does not know are kept when a piece is loaded and saved, and reported as
warnings.

**Beats** are quarter notes from 0 and may be fractions, whatever the meter is. **Seconds** are used
only by `ride`. Rows that start with a beat are in order of time.

## The piece

| Field | Default | Meaning |
| --- | --- | --- |
| `format` | required | 1 |
| `title` | `"Untitled"` | Names the take and tags the MP3. |
| `tempo` | `[[0, 500000]]` | `[beat, microseconds per quarter note]`. The first is at beat 0. 60,000,000 divided by the BPM. |
| `meter` | `[[0, 4, 4]]` | `[beat, beats in a bar, note value]`. For bar lines, not for the sound. |
| `sections` | `[]` | `[beat, label]`. |
| `length` | end of the last note | In beats. No note may end later. A loop repeats after exactly this long. |
| `speed` | `1` | Multiplies the whole tempo. Above 0, at most 10. |
| `mix` | `"natural"` | `"rock"` is the louder mix, see below. |
| `room` | `0.24` | How much reverb, 0 to 1. |
| `reverb` | `null` | Which room: `"hall"`, `"live-room"`, `"church"` or `"church-near"`, described below. `null` is the mix's own, a hall for `natural` and the live room for `rock`. |
| `ride` | `[]` | `[seconds, dB]` points of level automation for the whole mix, after its compressor. |
| `master` | `-3` | dB. -3 renders at the loudness asked for, and -6 at 3 dB less. |
| `compressor` | `false` | Holds down peaks of the whole mix, for loud drums. Not in the rock mix, which has its own. |
| `drive` | `0` | Saturation of the whole mix. 0 is off, 1 to 2 is useful. Not in the rock mix. |
| `ppq` | `960` | Ticks per beat in `score.mid`. |
| `parts` | required | At least one. |

## The rooms

| `reverb` | What it is |
| --- | --- |
| `hall` | The usual one. Computed, long and warm. |
| `live-room` | Computed, small and bright, for the rock mix. |
| `church` | St Andrew's Cathedral, Sydney, recorded far from the player. Distant and soft, for soloists. |
| `church-near` | The same recording set closer. Clearer, for a piano or a small group. |

`room` sets how much. For both churches the recording is played back at 1.46 times `room`: 0.24 puts
it 9 dB under the recorded level, 0.12 suits a piano beside a soloist, 0.5 sounds far away. The
direct sound of the recording is left out, and its own pre-delay stays: the first answer comes 23 ms
after the note in `church` and 13 ms after in `church-near`. `church` keeps 150 Hz to 5 kHz and
`church-near` 150 Hz to 7 kHz, with gentle slopes outside. `church` is 1.5 dB softer around 2 kHz.

## A part

| Field | Default | Meaning |
| --- | --- | --- |
| `name` | `""` | For people. It never changes the sound. |
| `instrument` | `"piano"` | A name from `automusic instruments`. |
| `notes` | `[]` | `[beat, pitch, length, velocity]`, see below. |
| `gain` | `0` | dB, -96 to 24. |
| `pan` | `0` | -100 is left, 100 right. `rhythm-guitar` is also voiced by its side: its amplifier is darker left of the middle, and past 50 a `cabinet` stands on that side. |
| `solo`, `mute` | `false` | If any part has `solo`, only those play. |
| `ride` | `[]` | `[seconds, dB]` points of level automation, -96 to 12 dB. Straight lines between them, and the first and last value hold outside. |
| `cc` | `[]` | `[beat, controller, value]`. 64 is the sustain pedal, down from value 64. 7 (volume) and 11 (expression) move in straight lines and multiply the level by value / 127. Others are kept for MIDI and not played. |
| `bend` | `[]` | `[beat, -8192 to 8191]`. Kept for MIDI and not played. |
| `left_hand` | `false` | `piano` and `felt-piano`: 0.8 dB quieter. |
| `take` | `1` | 2 is a second performance, for doubling a part. `rhythm-guitar` uses other recordings, and `solo-violin-legato` another player who comes in slightly late. The `neural-` soloists play every number from 1 to 999 differently. In the rock mix `lead-guitar` becomes a second guitarist with another speaker, to the right. |
| `width` | `0.6` | The `concert-` instruments: how much of their recorded stereo width they keep, 0 to 1. 0 is mono. |
| `cabinet` | none | `rhythm-guitar`: `classic`, `clean`, `heavy`, `dark` or `wide`. Replaces the built-in amplifier with one through recorded speakers. |
| `amp_gain` | `0` | Rock mix only: how hard the part is played into its amplifier, in dB, -24 to 36. For `rhythm-guitar` with a `cabinet`, and `picked-bass`. 5 is a full rock guitar. |

## A note

`[beat, pitch, length, velocity]`, or `[beat, pitch, length, velocity, technique]`

- `pitch` is a MIDI number from 0 to 127. 60 is C4, middle C. A kit's numbers are in
  `automusic instruments jazz-kit`.
- `length` is in beats, above 0.
- `velocity` is a whole number from 1 to 127.
- `technique` is how `lead-guitar` plays the note in the rock mix. `pick` is the usual way. `bend`
  pushes the string up two semitones into the note, `half-bend` one, and `double-bend` lets it sink
  and pushes it up again. `slide` comes from three semitones below. `hammer` sounds the note without
  a pick, after one just before it. `fall` drops away at the end.

Put notes in order of beat, then pitch. Instruments that join notes look at the one before and the
one after in the list.

## What a render does with it

1. Each note is played from recordings or a synthesizer. Small variations, such as which recording
   of a drum is used, come from the note's beat, pitch and velocity. The same piece always gives the
   same samples on the same versions.
2. Each part gets its amplifier or delay, then controllers, ride, gain, pan and a low cut at 29 Hz.
3. The room is added, then `compressor` and `drive`.
4. The mix is brought to the loudness asked for, or as close as its peaks allow.

## The rock mix

`"mix": "rock"` is for a loud band. It differs in these ways:

- Every part is first brought to one loudness, measured over all it plays, and then put in its usual
  place: drums highest, then basses, lead and rhythm guitars, piano, strings. `gain` moves it from
  there. So velocities shape a part, and do not decide how loud it is against the others.
- `rock-kit` plays in a small room with its shells compressed, and `lead-guitar` follows the
  `technique` of each note. Both have their own place from left to right and do not follow `pan`.
  `rhythm-guitar`, `picked-bass`, `piano` and the solo violins get a brighter, steadier tone.
- A compressor and saturation work on the whole mix, and it renders at -11.6 LUFS unless asked
  otherwise.
- `lead-guitar` plays through recorded speakers here, so it needs the `cabinets` pack.
- A passage takes as long to render as the whole piece, because the levels come from all of it.
