# The player that follows SFZ maps

[studio/voices.blood](studio/voices.blood) and [studio/voice_sound.blood](studio/voice_sound.blood)
play an instrument the way sfizz does. They play the single instruments of a collection, such as
`war-tuba/solo`, and every plain name that has a `map` in `catalog.json`. The other plain names keep
the older player in `sfz.blood` and `samples.blood`, so songs with them sound the same.

## How it's built

A map becomes a list of `MapVoice`, one for each region. Each step has its own function:

| Step | Function | What it does |
| --- | --- | --- |
| Read | `sfz_text` in `sfz.blood` | Puts `#include` and `#define` in place |
| | `tidied` | Gives every spelling of a setting one name |
| | `read_voices` | Walks through the headers, and leaves out what can't sound |
| | `inherit` | Hands settings down a level, and turns `key` into `lokey`, `hikey` and `pitch_keycenter` |
| | `map_voice` | Turns the settings of one region into a `MapVoice` |
| Choose | `cues` | Reads the whole part in order and says which voices answer each note |
| | `stop_others` | Says when a later voice stops them |
| | `knobs_at`, `lean` | Where the controllers stand: as the map sets them, as the part does, and the ones above 127 that tell about the note |
| Load | `prepare` in `samples.blood` | Loads only the recordings that the cues name |
| Sound | `settle` | How far the controllers move each setting |
| | `strength`, `level_of` | The level, from the note and from the controllers |
| | `add_voice` | Everything else, 32 frames at a time |
| | `limit` | The limiter at the end of some drum kits |

`track` in `piece.blood` calls `cues` once for a part and `add_cues` for every note.

**A setting that a controller or an LFO moves has a place in one list of numbers.** `PLACES` holds the
ones that every map has. `settle` adds up what the controllers do to each. Then `add_voice` adds the
LFOs and envelopes, which are `Link`s from a source to a place.

## Where a new opcode goes

1. Does it have several names? Add them to `one_name`.
2. Read it in `map_voice`, into a field of `MapVoice`. If a controller may move it, give it a name in
   `PLACES` too, and a number to go with it.
3. If it decides **whether** a voice answers, use it in `cues`. If it changes the sound, use it in
   `add_voice`.
4. A random choice comes from the note itself, as in `chance`, never from a clock. Give it a number of
   its own there.
5. Add a line to a test at the end of the file, and compare it with sfizz.
6. Add it to the list below.

A new opcode can change the instruments that already have names. Compare those again too.

## What it follows

- **Files:** `sample`, `default_path`, `#include`, `#define`, `note_offset`, `octave_offset`, and
  `*sine`, `*noise` and `*silence` instead of a file
- **Which voice:** `key`, `lokey`, `hikey`, `lovel`, `hivel`, `lorand`, `hirand`, `seq_length`,
  `seq_position`, `loccN`, `hiccN`, `sw_last`, `sw_down`, `sw_previous`, `sw_default`, `trigger`
  (`attack`, `first`, `legato`, `release`, `release_key`), `sustain_cc`
- **Pitch:** `pitch_keycenter`, `pitch_keytrack`, `tune`, `transpose`, `pitch_random`, `pitcheg_`,
  `pitchlfo_`
- **Recording:** `offset`, `offset_random`, `end`, `delay`, `loop_mode`, `loop_start`, `loop_end`, and
  the loops marked in WAV and FLAC files
- **Envelope:** `ampeg_` with `delay`, `start`, `attack`, `hold`, `decay`, `sustain`, `release`, the
  three shapes and `dynamic`
- **Level:** `volume`, `amplitude`, `amp_veltrack`, `amp_velcurve_N`, `amp_random`, `amplfo_`,
  `rt_decay`, `xfin_` and `xfout_` for strength, keys and controllers
- **Sides:** `pan`, `width`
- **Filters:** `cutoff`, `resonance`, `fil_type` (`lpf_1p`, `hpf_1p`, `lpf_2p`, `hpf_2p`, `bpf_2p`,
  `brf_2p`), `fil_keytrack`, `fil_keycenter`, `fil_veltrack`, `fil_random`, `fileg_`, `fillfo_`, the
  second filter, and the equalizers `eq1_` to `eq3_`
- **Movement:** `lfoN_` with `freq`, `phase`, `delay`, `fade` and waves 0 to 7, and the free envelopes
  `egN_`, on pitch, volume, pan, width, the filters and the equalizers
- **Stopping:** `group`, `off_by`, `off_mode`, `off_time`, `polyphony`, `note_polyphony`
- **Controllers:** `set_ccN`, `set_hdccN`, `_onccN`, `_ccN`, `_curveccN`, `<curve>`, and the extended
  controllers 131, 133 to 137, 140 and 141
- **At the end:** `<effect>` with `type=com.mda.Limiter`

## What it doesn't follow

| Opcode | Why |
| --- | --- |
| `bend_up`, `bend_down` | A part's pitch bends aren't played on any instrument |
| `on_loccN`, `start_loccN` | These start a sound when a knob turns, and a part plays notes |
| `_smoothccN` | A knob moves at once |
| `varN_`, an LFO on an LFO or an envelope's depth | sfizz doesn't follow them either |
| `egN_ampeg` | No map that we have needs it |
| Any other `<effect>` | No map that we have asks for one |

## What sfizz does that its documents don't tell

- Strength is (velocity / 127)², unless the map draws an `amp_velcurve`.
- A release, a decay or a choke falls by 90 dB in its time, and then goes out in 50 ms.
- Every map has a volume knob on controller 7 that stands at 100 and counts squared, which is 0.62. A
  map that names controller 7 anywhere doesn't have it, so it's 1.61 times louder next to the others.
- Several `amplitude_onccN` multiply. Other settings add up.
- `seq_position` counts for each region by itself, whenever a note is in its keys.
- `hivel` and `hiccN` reach to just below the next whole number.
- A loop that is marked in a recording plays when the map has no `loop_mode`.
- A voice stops everything that gives way to its group, also what the same note just started.
- `polyphony` under a header without `group` counts for everything below that header. `note_polyphony`
  comes from the first region of the group.
- A `release` voice sounds once for every voice that is still sounding on its key.
- `off_time` means `off_mode=time`, whatever `off_mode` says.

One thing differs from sfizz on purpose: `lochan`. Two guitars put every pitch on its usual string on
channel 1, and have one string each on the channels above. sfizz plays all of them for every note, so a
chord loses most of its notes. Here notes stay on channel 1 as long as each has a string of its own there.
Otherwise they share out the free strings, the highest note on the thinnest: see `choose_strings`. Notes of one
chord never stop each other there, even when a guitar has too few strings for them.

## Giving an instrument of a collection a name

1. Add a row to `members` of the collection, in `catalog.json` inside `library.zip`:

   ```json
   {"id": "solo", "title": "War Tuba · Solo", "notes": "One tuba playing short plain notes, from soft to very loud",
    "map": "War_tuba/Programs/2-solo-poly.sfz", "instruments": ["tuba", "staccato"], "keys": [[27, 64]]}
   ```

   `id` is the part after the slash. `map` is the file as `origins/COLLECTION.json` spells it.
   `instruments` is what the search looks for. `keys` are the stretches that sound.
2. Add the full name, such as `war-tuba/solo`, to `members` in `library.json`, in order.
3. Run `python find_check.py`. It compares both lists and checks the search.
4. Compare it with sfizz: the same notes, soft to loud, over all its keys. Look at which recording
   plays, when it starts and how loud it is.

Commit `library.zip` by itself, since two changes to it can't be merged.

## Moving a plain name to this player

Give its own row in `catalog.json` a `map`. Songs with that name then sound different, so this is only
for names that sounded wrong before, and the release note has to say it.
