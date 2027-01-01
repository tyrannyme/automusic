import { song, type Phrase, type Pitch } from "automusic"

// A band in a small kitchen. The bass leads, the trumpet has the tune.
const piece = song("Kitchen Floor", { bpm: 118, bars: 66, seed: 24, room: 0.12, reverb: "live-room" })
const kit = piece.part("Drums", "disco-kit", { gain: -1.5 })
const bass = piece.part("Bass", "electric-bass", { gain: 2 })
const guitar = piece.part("Guitar", "muted-guitar", { pan: 38, gain: 8 })
const keys = piece.part("Keys", "amber-tines", { pan: -34 })
const trumpet = piece.part("Trumpet", "trumpet", { pan: 8, gain: 5 })
const trombone = piece.part("Trombone", "trombone", { pan: -16, gain: 2 })
const vibes = piece.part("Vibes", "vibraphone", { pan: -20, gain: 3 })

// ——— The plan. One chord, one drum pattern and one guitar pattern for each bar.
// Change a word here and the whole band follows.
type Section = {
  name: string, chords: string, drums: string, guitar: string,
  keys?: number,       // how hard the keys play
  softer?: number,     // how far the bass holds back
  noBass?: boolean, claps?: boolean,
  up?: number,         // half steps above the home key
}
const plan: Section[] = [
  { name: "Bass first", chords: "Eb F", drums: "open turn", guitar: "- c" },
  { name: "The tune", chords: "Eb Dm Cm F Eb Dm CmF Bb", drums: "easy easy easy turn open open open turn", guitar: "d a b c d a b c", keys: 56 },
  { name: "Quieter", chords: "Gm C Eb F", drums: "hush hush hush hush", guitar: "- - b c", keys: 64, softer: 10 },
  { name: "Claps", chords: "Eb F", drums: "clap clap", guitar: "d a", keys: 56, noBass: true },
  { name: "Everybody", chords: "Eb Dm Cm F Eb Dm CmF Bb", drums: "open turn open open open turn open turn", guitar: "d a b c d a b c", keys: 56, claps: true },
  { name: "The bass sings", chords: "Eb Dm Cm F Eb Dm CmF Bb", drums: "light light light light easy easy easy turn", guitar: "- - b c b a b c", keys: 54, noBass: true },
  { name: "The next room", chords: "Gb Ab Fm Bbm Gb Ab Cm F", drums: "half half half half open open open turn", guitar: "e e e a e e b c", keys: 60 },
  { name: "Claps again", chords: "Eb F Eb F", drums: "clap clap stomp stomp", guitar: "e a d a", keys: 60, noBass: true },
  { name: "Here it comes", chords: "Cm Dm F G", drums: "rise1 rise1 rise2 rise3", guitar: "d a b c", keys: 62 },
  { name: "One step up", chords: "Eb Dm Cm F Eb Dm CmF Bb", drums: "open turn open open open turn open turn", guitar: "d a b c d a b c", keys: 58, claps: true, up: 2 },
  { name: "Last dance", chords: "Eb Dm Cm F Eb Dm CmF Gm CmF", drums: "light light open turn open turn open turn open", guitar: "b a d c d a b c d", keys: 58, claps: true, up: 2 },
]

// ——— The bass has two rhythms, eight notes each: start, length, strength.
const hop = [[0, 0.5, 104], [0.75, 0.2, 80], [1.25, 0.2, 92], [1.5, 0.4, 88], [2.5, 0.24, 94], [2.75, 0.24, 82], [3.25, 0.24, 84], [3.5, 0.45, 92]]
const plant = [[0, 0.5, 104], [0.75, 0.2, 80], [1.25, 0.2, 92], [2, 0.4, 100], [2.5, 0.24, 90], [2.75, 0.24, 82], [3.25, 0.24, 86], [3.5, 0.45, 92]]

// Each chord: the bass line, two notes for the keys, three strings for the guitar.
// The last bass note leans into the next bar.
const chords: Record<string, [number[][], string, string, string]> = {
  Eb: [hop, "Eb2 Eb2 Eb3 Bb2 C3 Bb2 G2 Eb2", "G3 D4", "Bb3 D4 G4"],
  Dm: [plant, "D2 D2 D3 D2 C3 A2 F2 Db2", "F3 C4", "A3 C4 F4"],
  Cm: [hop, "C2 C2 C3 G2 Bb2 G2 Eb2 E2", "Eb3 Bb3", "Bb3 Eb4 G4"],
  F: [plant, "F2 F2 F2 F1 G1 A1 C2 D2", "Eb3 A3", "A3 Eb4 G4"],
  CmF: [plant, "C2 C2 C3 F2 C3 A2 F2 A1", "Eb3 A3", "A3 Eb4 G4"],
  Bb: [plant, "Bb1 Bb1 Bb2 Bb1 G2 F2 D2 A1", "D3 G3", "Bb3 D4 F4"],
  Gm: [hop, "G1 G1 G2 F2 D2 F2 G2 D2", "F3 Bb3", "Bb3 D4 F4"],
  C: [hop, "C2 C2 C3 Bb2 G2 Bb2 C3 D2", "E3 Bb3", "Bb3 E4 G4"],
  G: [plant, "G2 G2 D2 G1 A1 B1 D2 E2", "F3 B3", "B3 F4 G4"],
  Gb: [hop, "Gb1 Gb1 Gb2 Db2 Eb2 Db2 Bb1 G1", "F3 Bb3", "Bb3 Db4 F4"],
  Ab: [plant, "Ab1 Ab1 Ab2 Ab1 Gb2 Eb2 C2 Eb2", "Gb3 C4", "C4 Eb4 Gb4"],
  Fm: [hop, "F2 F2 F2 C2 Eb2 C2 Ab1 A1", "Eb3 Ab3", "C4 Eb4 Ab4"],
  Bbm: [hop, "Bb1 Bb1 Bb2 F2 Ab2 F2 Db2 G1", "Db3 Ab3", "Db4 F4 Ab4"],
}
const words = (text: string) => text.split(" ")
const notes = (text: string) => words(text) as Pitch[]

// ——— Drums and guitar are written in sixteenths: X strong, x plain, o barely there.
const strength: Record<string, number> = { X: 104, x: 82, o: 46 }
const each = (tab: string, play: (at: number, velocity: number) => void) =>
  [...tab].forEach((mark, i) => mark in strength && play(i / 4, strength[mark]))

const KICK = 36, STICK = 37, SNARE = 38, CLAP = 39, HAT = 42, LOW = 45, OPEN = 46, HIGH = 48, CRASH = 49, SHAKE = 54, RISE = 81
type Beat = Record<number, string>
const beats: Record<string, Beat> = {
  easy: { [KICK]: "X...X...X...X...", [SNARE]: "....X..o....X...", [HAT]: "x.o.x.oox.o.x.oo" },
  open: { [KICK]: "X...X...X.x.X...", [SNARE]: "....X..o.o..X...", [HAT]: "xo.oxo.oxo.oxo.o", [OPEN]: "..x...x...x...x." },
  turn: { [KICK]: "X..xX...X...X...", [SNARE]: "....X..o.o..X.xX", [HAT]: "xo.oxo.oxo.ox...", [OPEN]: "..x...x...x....." },
  hush: { [KICK]: "X.........x.....", [STICK]: "....x.......x..o", [HAT]: "x.oox.oox.oox.oo" },
  light: { [KICK]: "X...X...X...X...", [STICK]: "....X..o....X..o", [HAT]: "x.oox.oox.oox.oo" },
  half: { [KICK]: "X..x......x.....", [SNARE]: "........X....o..", [HAT]: "x.x.x.xox.x.x.x." },
  clap: { [CLAP]: "....X.......X...", [SHAKE]: "x.oxx.oxx.oxx.ox" },
  stomp: { [KICK]: "X.....x.X.......", [CLAP]: "....X.......X..x", [SHAKE]: "x.oxx.oxx.oxx.ox" },
  rise1: { [KICK]: "X...X...X...X...", [CLAP]: "....X.......X...", [HAT]: "x.o.x.o.x.o.x.o." },
  rise2: { [KICK]: "X...X...X...X...", [SNARE]: "o.o.x.o.o.o.x.x.", [HAT]: "x.x.x.x.x.x.x.x." },
  rise3: { [KICK]: "X...X...X.......", [SNARE]: "x.x.x.x.xxxx....", [HIGH]: "............X.x.", [LOW]: "..............XX", [RISE]: "........x......." },
}
const party: Beat = { [CLAP]: "....x.......x...", [SHAKE]: "..o...o...o...o." }
const scratch: Record<string, string> = {
  a: "..xo..X.xo..o.x.", b: "..x..ox.o.x..ox.", c: "..x...X...xoX...", d: "x.oX..o...x.oxX.", e: "..X.....o.x...x.",
}
function drums(bar: number, beat: Beat) {
  for (const key in beat)
    each(beat[key], (at, velocity) => kit.bar(bar).at(at).chord([+key], 0.2, { velocity, humanize: { ms: 5, velocity: 5 } }))
}

// ——— The band plays the plan.
let bar = 1
for (const part of plan) {
  piece.section(bar, part.name)
  const transpose = part.up ?? 0
  words(part.chords).forEach((name, i) => {
    const [rhythm, line, two, three] = chords[name]
    drums(bar, beats[words(part.drums)[i]])
    if (part.claps) drums(bar, party)

    if (!part.noBass) bass.bar(bar).phrase(
      notes(line).map((key, n) => [rhythm[n][0], key, rhythm[n][1], rhythm[n][2]] as const),
      { transpose, softer: part.softer ?? 0, humanize: { ms: 4, velocity: 4 } })

    each(scratch[words(part.guitar)[i]] ?? "", (at, velocity) =>
      guitar.bar(bar).at(at).chord(notes(three), 0.14, { transpose, velocity: velocity - 8, roll: 0.012, humanize: { ms: 4, velocity: 5 } }))

    if (part.keys) for (const [at, length] of [[0, 1.4], [2.75, 0.9]])
      keys.bar(bar).at(at).chord(notes(two), length, { transpose, velocity: part.keys, roll: 0.02, humanize: { ms: 8, velocity: 5 } })
    bar++
  })
}

// ——— The tune reaches up from the same F each time, a little less far.
const pickup: Phrase = [[3.5, "F4", 0.45, 78]]
const reach: Phrase = [
  [0, "D5", 1.1, 96], [1.5, "Bb4", 0.5, 80], [2.25, "A4", 0.25, 72], [2.5, "Bb4", 0.75, 84], [3.5, "F4", 0.45, 76],
  [4, "C5", 1.1, 94], [5.5, "A4", 0.5, 78], [6.25, "G4", 0.25, 70], [6.5, "A4", 0.75, 82], [7.5, "F4", 0.45, 74],
]
const climb: Phrase = [
  [0, "Bb4", 1.1, 92], [1.5, "G4", 0.5, 78], [2.25, "F4", 0.25, 70], [2.5, "G4", 0.75, 82],
  [4, "A4", 0.5, 84], [4.75, "Bb4", 0.25, 80], [5, "C5", 0.45, 88], [5.5, "D5", 0.5, 92],
  [6.25, "F5", 0.9, 100], [7.5, "F4", 0.45, 76],
]
const home: Phrase = [
  [0, "Eb5", 0.6, 92], [0.75, "F5", 0.25, 90], [1, "G5", 1, 104], [2.25, "F5", 0.25, 88],
  [2.5, "D5", 0.6, 92], [3.25, "C5", 0.25, 80], [3.5, "D5", 0.5, 86], [4, "Bb4", 1.3, 92],
]
const homeBelow: Phrase = [
  [0, "C4", 0.6, 88], [0.75, "D4", 0.25, 86], [1, "Eb4", 1, 98], [2.25, "C4", 0.25, 84],
  [2.5, "A3", 0.6, 88], [3.25, "G3", 0.25, 78], [3.5, "A3", 0.5, 84], [4, "D4", 1.3, 90],
]
const breath = { humanize: { ms: 9, velocity: 4 } }
const noPickup = { change: { 9: { length: 1.2 }, 10: { skip: true } } }
// The trombone is an octave down. One note of the climb is too high for it a step up, so it takes the D.
const reachable = { change: { 9: { pitch: "D4" as Pitch } } }

function tune(horn: typeof trumpet, bar: number, ending: Phrase, octave = 0, up = 0) {
  const how = { transpose: octave + up, ...breath }
  horn.bar(bar - 1).phrase(pickup, how)
  horn.bar(bar).phrase(reach, how)
  horn.bar(bar + 2).phrase(climb, { ...how, ...(octave && up ? reachable : {}) })
  horn.bar(bar + 4).phrase(reach, { ...how, ...noPickup })
  horn.bar(bar + 6).phrase(ending, { transpose: up, ...breath })
}
tune(trumpet, 3, home)
tune(trumpet, 17, home)
tune(trombone, 17, homeBelow, -12)
tune(trumpet, 49, home, 0, 2)
tune(trombone, 49, homeBelow, -12, 2)

// ——— Quieter: the vibes answer while the horns are away, then remember the tune over the claps.
vibes.bar(11).phrase([
  [1.5, "D5", 0.5, 66], [2, "F5", 0.5, 72], [2.75, "G5", 1, 76], [5.5, "D5", 0.5, 64], [6, "E5", 0.5, 68], [6.75, "G5", 1, 74],
  [9.5, "D5", 0.5, 68], [10, "F5", 0.5, 74], [10.75, "Bb5", 1, 82], [13, "A5", 0.5, 78], [13.5, "G5", 0.5, 74], [14.75, "F5", 1, 76],
], breath)
const memory: Phrase = [[0, "C6", 0.5, 80], [0.75, "A5", 0.25, 70], [1, "G5", 0.5, 74], [1.5, "F5", 1, 78]]
vibes.bar(15).phrase(reach.slice(0, 4), { transpose: 12, softer: 12, ...breath })
vibes.bar(16).phrase(memory, breath)

// A little light over the full band, in the gaps of the tune.
const sparkle: Phrase = [[1, "F5", 0.25, 62], [1.25, "G5", 0.25, 66], [3, "Bb5", 0.25, 72], [3.25, "F5", 0.4, 62]]
for (const bar of [17, 19, 21]) vibes.bar(bar).phrase(sparkle, breath)
for (const bar of [49, 51, 53]) vibes.bar(bar).phrase(sparkle, { transpose: 2, ...breath })

// ——— The bass sings: the same tune two octaves down. The left hand of the keys looks after the roots.
const low = { transpose: -24, humanize: { ms: 5, velocity: 4 } }
bass.bar(25).phrase(reach, low)
bass.bar(27).phrase(climb, low)
bass.bar(29).phrase(reach, { ...low, ...noPickup })
bass.bar(31).phrase(home, { ...low, change: { 5: { length: 0.3 } } })
bass.bar(32).phrase([[2, "Bb1", 0.4, 98], [2.75, "D2", 0.24, 84], [3, "Bb1", 0.4, 90], [3.5, "G1", 0.45, 92]], { humanize: { ms: 4 } })
words("Eb2 D2 C2 F2 Eb2 D2 C2 Bb1").forEach((root, i) => {
  keys.bar(25 + i).phrase([[0, root as Pitch, 1.3, 74], [2, (i === 6 ? "F2" : root) as Pitch, 0.6, 62]], breath)
})
vibes.bar(26).phrase([[1, "F5", 0.25, 64], [1.25, "A5", 0.5, 70]], breath)
vibes.bar(28).phrase([[2.25, "G5", 0.25, 66], [2.5, "A5", 0.25, 70], [2.75, "C6", 0.7, 78]], breath)
vibes.bar(30).phrase([[1, "F5", 0.25, 66], [1.25, "A5", 0.5, 72], [3, "C6", 0.25, 74], [3.25, "D6", 0.6, 80]], breath)
vibes.bar(32).phrase([[1.5, "D5", 0.25, 68], [1.75, "F5", 0.25, 72], [2, "G5", 0.25, 74], [2.25, "Bb5", 1.2, 82]], breath)

// ——— The next room: new chords, and the trombone goes in first.
trombone.bar(33).phrase([
  [0, "Db4", 1.4, 84], [1.5, "Eb4", 0.5, 78], [2, "F4", 1.6, 92], [4, "Eb4", 1.4, 86], [5.5, "C4", 0.5, 76], [6, "Bb3", 1.6, 82],
  [8, "C4", 1.4, 84], [9.5, "Bb3", 0.5, 76], [10, "Ab3", 0.9, 80], [11, "Bb3", 0.45, 80], [11.5, "C4", 0.45, 84], [12, "Db4", 2.6, 90],
  [16, "Bb3", 1.4, 84], [17.5, "C4", 0.5, 80], [18, "Db4", 1.6, 90], [20, "C4", 1.4, 86], [21.5, "Db4", 0.5, 82], [22, "Eb4", 1.6, 92],
  [24, "Eb4", 1.9, 94], [26, "D4", 0.5, 84], [26.5, "C4", 1.2, 86], [28, "C4", 1.4, 88], [29.5, "A3", 1.5, 84],
], breath)
trumpet.bar(37).phrase([
  [0, "Db5", 1.4, 86], [1.5, "Eb5", 0.5, 82], [2, "F5", 1.6, 94], [4, "Eb5", 1.4, 88], [5.5, "F5", 0.5, 86], [6, "Gb5", 1.6, 98],
  [8, "G5", 1.9, 104], [10, "F5", 0.5, 90], [10.5, "Eb5", 1.2, 90], [12, "Eb5", 0.9, 92], [13, "D5", 0.45, 84], [13.5, "C5", 1.5, 86],
], breath)
vibes.bar(34).phrase([[2.5, "F5", 0.25, 66], [2.75, "Ab5", 0.25, 70], [3, "C6", 0.8, 76]], breath)
vibes.bar(36).phrase([[1.5, "F5", 0.25, 68], [1.75, "Ab5", 0.25, 72], [2, "Db6", 0.5, 80], [2.75, "C6", 0.25, 72], [3, "Ab5", 0.8, 74]], breath)
vibes.bar(40).phrase([[2, "G5", 0.25, 70], [2.25, "A5", 0.25, 74], [2.5, "C6", 1, 80]], breath)

// ——— Claps again: the vibes call, the horns answer.
vibes.bar(41).phrase(reach.slice(0, 4), { transpose: 12, softer: 10, ...breath })
vibes.bar(42).phrase(memory.slice(0, 2), breath)
vibes.bar(43).phrase(reach.slice(0, 4), { transpose: 12, softer: 6, ...breath })
vibes.bar(44).phrase(memory.slice(0, 2), breath)
const reply: Phrase = [[1.5, "C5", 0.2, 82], [1.75, "D5", 0.2, 84], [2.5, "F5", 0.4, 92], [3.25, "D5", 0.4, 84]]
const replyBelow: Phrase = [[1.5, "A3", 0.2, 80], [1.75, "Bb3", 0.2, 82], [2.5, "D4", 0.4, 90], [3.25, "A3", 0.4, 82]]
for (const bar of [42, 44]) {
  trumpet.bar(bar).phrase(reply, breath)
  trombone.bar(bar).phrase(replyBelow, breath)
}

// ——— Here it comes: every bar starts higher than the last, and ends one step above home.
trumpet.bar(45).phrase([
  [0, "Eb5", 1.1, 82], [1.5, "C5", 0.5, 76], [2.5, "D5", 0.75, 80], [4, "F5", 1.1, 88], [5.5, "D5", 0.5, 80], [6.5, "E5", 0.75, 84],
  [8, "G5", 1.1, 96], [9.5, "F5", 0.5, 88], [10.5, "G5", 0.75, 94], [12, "A5", 0.6, 102], [12.75, "G5", 0.25, 94], [13, "F5", 0.45, 96], [13.5, "D5", 0.9, 98],
], breath)
trombone.bar(47).phrase([
  [0, "Eb4", 1.1, 86], [1.5, "C4", 0.5, 80], [2.5, "Eb4", 0.75, 86], [4, "D4", 0.6, 94], [4.75, "D4", 0.25, 88], [5, "B3", 0.45, 90], [5.5, "B3", 0.9, 92],
], breath)

// ——— Last dance: trombone and vibes start it, the trumpet comes back for the climb.
const up = { transpose: 2, ...breath }
trombone.bar(56).phrase(pickup, { ...breath, transpose: -10 })
trombone.bar(57).phrase(reach, { ...breath, transpose: -10 })
vibes.bar(57).phrase(reach, { ...breath, transpose: 14, softer: 4, change: { 5: { skip: true }, 10: { skip: true } } })
trumpet.bar(58).phrase(pickup, up)
for (const [horn, octave, ending] of [[trumpet, 0, home], [trombone, -12, homeBelow]] as const) {
  const how = { ...breath, transpose: octave + 2 }
  horn.bar(59).phrase(climb, { ...how, ...(octave ? reachable : {}) })
  horn.bar(61).phrase(reach, { ...how, ...noPickup })
  horn.bar(63).phrase(ending, up)
  horn.bar(65).phrase(ending, up)
}
for (const bar of [59, 61]) vibes.bar(bar).phrase(sparkle, up)
// Not home yet: the band lands next door and walks up for one more go.
trumpet.bar(64).phrase([[2, "Bb4", 0.4, 84], [2.75, "C5", 0.25, 86], [3.25, "D5", 0.6, 92]], up)
trombone.bar(64).phrase([[2, "G3", 0.4, 82], [2.75, "A3", 0.25, 84], [3.25, "Bb3", 0.6, 90]], up)

// ——— Crashes, one fill, and two hits to finish.
for (const bar of [1, 3, 33, 37]) drums(bar, { [CRASH]: "x" })
for (const bar of [17, 49, 59]) drums(bar, { [CRASH]: "X" })
drums(16, { [HIGH]: "........x.xx....", [LOW]: "............X.X.", [RISE]: "........x......." })
drums(66, { [KICK]: "X.....X.", [SNARE]: "..oo.xX.", [CRASH]: "......X." })
bass.bar(66).phrase([[0, "C2", 0.4, 100], [0.75, "E2", 0.24, 92], [1, "G2", 0.24, 94], [1.25, "A2", 0.24, 96], [1.5, "C3", 0.5, 106]])
for (const at of [0, 1.5]) {
  guitar.bar(66).at(at).chord(["C4", "E4", "G4"], 0.3, { velocity: 90, roll: 0.012 })
  keys.bar(66).at(at).chord(["E3", "A3", "D4"], 0.4, { velocity: 78, roll: 0.01 })
}
trumpet.bar(66).at(1.5).note("G5", 0.35, 104)
trombone.bar(66).at(1.5).note("E4", 0.35, 102)
vibes.bar(66).at(1.5).chord(["G5", "C6", "E6"], 2.2, { velocity: 78, roll: 0.03 })
export default piece
