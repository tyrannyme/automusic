import { song, pitch, type Phrase, type Pitch } from "automusic"

// A gigue, the fast dance in six that closed a suite three hundred years ago.
// The harpsichord plays it nicely once. Then the band comes through the wall.
const piece = song("Powder Room", { bpm: 204, bars: 133, meter: [6, 8], seed: 4, mix: "rock", master: -9.4, room: 0.14,
  ride: [[0, -5], [3.2, -5], [3.53, 0], [24.4, 0], [24.8, -6], [30, -4], [31.7, 0],
    [76.5, 0], [76.8, -5], [87, -1.5], [94.2, 0]] })
const keys = piece.part("Harpsichord", "harpsichord", { gain: 3.6, pan: -15 })
const kit = piece.part("Drums", "rock-kit")
const bass = piece.part("Bass", "picked-bass", { gain: -2, amp_gain: 6 })
const left = piece.part("Guitar left", "rhythm-guitar", { gain: 3.5, pan: -96, cabinet: "classic", amp_gain: 4 })
const right = piece.part("Guitar right", "rhythm-guitar", { gain: 3.5, pan: 96, cabinet: "classic",
  amp_gain: 4, take: 2 })
const lead = piece.part("Lead guitar", "lead-guitar", { gain: -3 })
const second = piece.part("Second lead", "lead-guitar", { gain: -6, take: 2 })

type Row = [number, number, number, number]
// Nobody plays like a clock: every note lands a hair early or late. by(3) is that, three semitones up.
const loose = { humanize: { ms: 5, velocity: 4 } }
const by = (semitones: number) => ({ ...loose, transpose: semitones })

// Guitar tab, one word per eighth note. A name is a loud power chord, "." mutes the low
// string with the palm, ":" does it twice as fast, "-" lets the chord ring, "_" is silence.
function tab(words: string, low: Pitch, shape = [0, 7]): Phrase {
  const rows: Row[] = []
  words.split(/[\s|]+/).forEach((word, i) => {
    if (word === "-") rows.slice(-shape.length).forEach(row => (row[2] += 0.5))
    else if (word === ".") rows.push([i / 2, pitch(low), 0.4, 70])
    else if (word === ":") rows.push([i / 2, pitch(low), 0.2, 72], [i / 2 + 0.25, pitch(low), 0.2, 64])
    else if (word !== "_") rows.push(...shape.map((up): Row => [i / 2, pitch(word as Pitch) + up, 0.47, 106]))
  })
  return rows
}
const single = (words: string, low: Pitch = "E2") => tab(words, low, [0])
// Who plays a line of tab: both guitars, and the bass an octave down without the fifths.
function band(words: string, low: Pitch = "E2", up = 0, shape = [0, 7]) {
  const move = (rows: Phrase, far: number) =>
    rows.map(([at, key, ...rest]) => [at, pitch(key) + far, ...rest] as const)
  const chords = move(tab(words, low, shape), up)
  return [[left, chords], [right, chords], [bass, move(single(words, low), up - 12)]] as const
}

// Drum tab, twelve steps to the bar. X is hard, x is normal, o is a ghost.
const drums = { kick: 36, stick: 37, snare: 38, hat: 42, foot: 44, open: 46, ride: 51, china: 52,
  crash: 49, crash2: 57, high: 50, mid: 47, floor: 41 }
const beat = (lines: Partial<Record<keyof typeof drums, string>>): Phrase =>
  Object.entries(lines).flatMap(([name, steps]) => [...steps].flatMap((step, i) =>
    step === "." ? [] : [[i / 4, drums[name as keyof typeof drums], 0.25, { X: 120, x: 98, o: 46 }[step]] as Row]))

piece.section(1, "Curtsy")
const gigue: Phrase = [
  [0, "E4", 0.95, 92], [1, "B4", 0.45, 76], [1.5, "G4", 0.95, 88], [2.5, "F#4", 0.45, 74],
  [3, "E4", 0.45, 88], [3.5, "D#4", 0.45, 74], [4, "E4", 0.45, 78], [4.5, "F#4", 0.95, 88], [5.5, "B3", 0.45, 72],
  [6, "E4", 0.95, 92], [7, "B4", 0.45, 78], [7.5, "C5", 0.95, 94], [8.5, "A4", 0.45, 76],
  [9, "B4", 0.45, 94], [9.5, "A4", 0.45, 80], [10, "G4", 0.45, 82],
  [10.5, "F#4", 0.45, 86], [11, "E4", 0.45, 78], [11.5, "D#4", 0.45, 84],
]
keys.bar(1).phrase(gigue, by(12))
keys.bar(1).phrase([
  [0, "E3", 1.4, 74], [1.5, "B3", 1.4, 66],
  [3, "G3", 1.4, 72], [4.5, "D#3", 1.4, 70],
  [6, "E3", 1.4, 74], [7.5, "A3", 1.4, 72],
  [9, "B3", 1.4, 74], [10.5, "B2", 1.4, 78],
], loose)
kit.bar(4).phrase(beat({ snare: "......x.xxXX", floor: "..........XX" }), loose)

piece.section(5, "Riff")
for (const [who, notes] of band("E2 - B2 G2 - F#2 | E2 D#2 E2 F#2 - B2 | E2 - B2 C3 - A2 | B2 A2 G2 F#2 E2 D#2"))
  who.bar(5).phrase(notes, loose)
for (const [who, notes] of band("E2 . B2 G2 . F#2 | E2 D#2 E2 F#2 : B2 | E2 . B2 C3 . A2 | B2 - B2 D#3 - F#3"))
  who.bar(9).phrase(notes, loose)
const gallop = ["X...xxX...x.", "X.x.x.X...xx", "X...xxX.x.x.", "X.x.X.X.X.X."]
gallop.forEach((kick, i) => {
  const snare = i < 3 ? "......X....o" : "....x.X.X.XX"
  kit.bar(5 + i).phrase(beat({
    kick, snare, open: "x.x.x.x.x.x.", ...(i % 2 ? {} : { crash: "X..........." }),
  }), loose)
  if (i < 3) kit.bar(9 + i).phrase(beat({
    kick, snare, ride: "x.x.x.x.x.x.", ...(i ? {} : { crash2: "X..........." }),
  }), loose)
})
kit.bar(12).phrase(beat({
  kick: "X.....X.....", snare: "X.xx..X.....", high: "....xx......", mid: ".......xx...", floor: ".........xxx",
}), loose)

// A rolling hand for the harpsichord: three notes, up and down, six to the bar.
const names = (words: string) => words.split(" ") as Pitch[]
function roll(hand: string): Phrase {
  const [a, b, c] = names(hand)
  return [c, b, a, b, c, b].map((key, i) => [i / 2, key, 0.48, i % 3 ? 76 : 96] as const)
}
function sparkle(bar: number, up = 0) {
  const shift = (key: Pitch) => ({ pitch: pitch(key) + up })
  keys.bar(bar).phrase(roll("E5 G5 B5"), { ...by(up), change: { 6: shift("F#5") } })
  keys.bar(bar + 1).phrase(roll("D#5 F#5 B5"), { ...by(up), change: { 3: shift("E5") } })
  keys.bar(bar + 2).phrase(roll("E5 A5 C6"), { ...by(up), change: { 1: shift("B5") } })
}
sparkle(9)
keys.bar(12).phrase([[0, "B5", 1.4, 96], [1.5, "A5", 0.25, 84], [1.75, "G5", 0.25, 84], [2, "F#5", 0.25, 88],
  [2.25, "E5", 0.25, 88], [2.5, "D#5", 0.45, 92]], loose)

// Down a fifth every bar, the oldest chase in music. In the last two bars six is
// counted as three twos instead of two threes, and the floor tilts.
const hands = ["E5 G5 B5", "E5 A5 C6", "D5 F#5 A5", "D5 G5 B5", "E5 G5 C6", "C5 F#5 A5", "D#5 F#5 B5", "D#5 A5 B5"]
const tune: Phrase = [
  [0, "G4", 1, 104, "bend"], [1, "F#4", 0.5, 88], [1.5, "E4", 1, 94], [2.5, "B3", 0.5, 84],
  [3, "C4", 1, 94], [4, "D4", 0.5, 88, "hammer"], [4.5, "E4", 1.5, 100],
  [6, "F#4", 1, 102, "bend"], [7, "E4", 0.5, 88], [7.5, "D4", 1, 94], [8.5, "A3", 0.5, 84],
  [9, "B3", 1, 94], [10, "C4", 0.5, 88, "hammer"], [10.5, "D4", 1.5, 100],
  [12, "E4", 1, 102, "bend"], [13, "D4", 0.5, 88], [13.5, "C4", 1, 94], [14.5, "G3", 0.5, 84],
  [15, "A3", 1, 92], [16, "B3", 0.5, 88, "hammer"], [16.5, "C4", 1.5, 100],
  [18, "D#4", 1, 102], [19, "B3", 1, 92], [20, "F#4", 1, 104],
  [21, "A4", 1, 108], [22, "F#4", 1, 98], [23, "B4", 1, 114, "bend"],
]
function chase(bar: number, up: number, handUp: number, kicks = gallop) {
  lead.bar(bar).phrase(tune, by(up > 0 ? up + 12 : 0))
  hands.forEach((hand, i) => keys.bar(bar + i).phrase(roll(hand), by(handUp)))
  ;names("E2 A2 D2 G2 C3 F#2").forEach((root, i) => {
    const words = i % 2 ? `${root} . . ${root} . ${root}` : `${root} . : ${root} . .`
    for (const [who, notes] of band(words, root, up, root === "F#2" ? [0, 12] : [0, 7]))
      who.bar(bar + i).phrase(notes, loose)
    kit.bar(bar + i).phrase(beat({
      kick: kicks[i % 3], snare: i === 5 ? "......X.x.xx" : "......X..o..", ride: "X.x.x.X.x.x.",
      ...(i % 2 ? {} : { crash: "X..........." }),
    }), loose)
  })
  for (const [who, notes] of band("B2 . B2 . B2 . | B2 . D#3 . B2 .", "B2", up))
    who.bar(bar + 6).phrase(notes, loose)
  kit.bar(bar + 6).phrase(beat({ kick: "X.......X...", snare: "....X.......", china: "X...X...X..." }), loose)
  kit.bar(bar + 7).phrase(beat({
    kick: "X...X...X...", snare: "X.xxX.......", high: ".......x....", mid: "........xx..", floor: "..........XX",
    crash2: "X...X.......",
  }), loose)
}
piece.section(13, "Chase")
chase(13, 0, 0)

// Half speed. The bass walks down the stairs one step at a time.
piece.section(21, "Stairs")
;["E2 B2", "F#2 B2", "G2 D3", "E2 A2", "G2 C3", "E2 A2", "F#2 B2", "F#2 B2"].forEach((pair, i) => {
  const notes = names(pair)
  for (const guitar of [left, right]) {
    guitar.bar(21 + i).chord(notes, i === 7 ? 1 : 1.9, { velocity: 108, ...loose })
    if (i < 7) guitar.bar(21 + i).at(2).phrase([[0, notes[0], 0.4, 74], [0.5, notes[0], 0.4, 78]], loose)
  }
  bass.bar(21 + i).phrase([[0, names("E2 D#2 D2 C#2 C2 A1 B1 B1")[i], i === 7 ? 1 : 2.4, 100]], loose)
  const down = { kick: "X.......x...", crash: "X...........", china: "......x....." }
  const back = { kick: "........x.xx", snare: "X.........o.", china: "X.....x....." }
  if (i < 7) kit.bar(21 + i).phrase(beat(i % 2 ? back : down), loose)
})
kit.bar(28).phrase(beat({ kick: "X...........", snare: "X...........", crash: "X..........." }), loose)
const steps = ["E5 B5 G5 F#5", "F#5 B5 A5 F#5", "G5 B5 D5 G5", "A5 E5 A5 G5", "G5 C6 E5 G5", "A5 C6 E5 A5",
  "B5 F#5 A5 F#5"]
steps.forEach((words, i) => {
  const [a, b, c, d] = names(words)
  keys.bar(21 + i).phrase([[0, a, 0.95, 98], [1, b, 0.45, 84], [1.5, c, 0.95, 94], [2.5, d, 0.45, 82]], loose)
})
const fallDown = names("B5 A5 G5 F#5 E5 D#5 C5 B4 A4 G4 F#4 D#4")
keys.bar(28).phrase(fallDown.map((key, i) => [i / 4, key, 0.25, 96 - i * 3] as const), loose)

// Alone again and low, until D7 opens the wrong door: G minor.
piece.section(29, "Candle")
keys.bar(29).phrase(gigue, { ...loose, softer: 30,
  change: { 16: { pitch: "G4" }, 17: { pitch: "E4" }, 18: { pitch: "C4" }, 19: { pitch: "B3" } } })
keys.bar(29).phrase([[0, "E3", 2.9, 50], [3, "B2", 2.9, 50], [6, "A2", 2.9, 50], [9, "C3", 2.9, 50]], loose)
keys.bar(33).phrase([
  [0, "A4", 1, 58], [1, "E4", 0.5, 50], [1.5, "C5", 1, 62], [2.5, "B4", 0.5, 52],
  [3, "A4", 0.5, 62], [3.5, "G4", 0.5, 56], [4, "A4", 0.5, 60], [4.5, "E5", 1.5, 68],
  [6, "F#4", 0.5, 66], [6.5, "A4", 0.5, 64], [7, "C5", 0.5, 68],
  [7.5, "D5", 0.5, 74], [8, "C5", 0.5, 70], [8.5, "D5", 0.5, 76],
  [9, "F#5", 0.5, 84], [9.5, "D5", 0.5, 78], [10, "F#5", 0.5, 88], [10.5, "A5", 0.5, 94], [11, "C6", 0.5, 104],
], loose)
bass.bar(33).phrase([[0, "A1", 2.8, 60], [3, "C2", 2.8, 64]], loose)
bass.bar(35).phrase([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [n / 2, "D2", 0.45, 62 + n * 5]), loose)
for (const bar of [29, 31, 33]) kit.bar(bar).phrase(beat({ hat: "o.....o....." }), loose)
for (const bar of [30, 32, 34]) kit.bar(bar).phrase(beat({ stick: "......o.....", hat: "o...o......." }), loose)
kit.bar(35).phrase(beat({ floor: "o.o.o.x.x.x.", snare: "......o.o.o." }), loose)
kit.bar(36).phrase(beat({ floor: "x.x.x.X.X...", snare: "x.xxx.X.X..." }), loose)

piece.section(37, "Riff, a third higher")
const riff = "E2 . B2 G2 . F#2 | E2 D#2 E2 F#2 : B2 | E2 . B2 C3 . A2 | B2 A2 G2 F#2 E2 D#2"
const riffAgain = "E2 : B2 G2 : F#2 | E2 D#2 E2 F#2 . B2 | E2 : B2 C3 : A2 | B2 A2 G2 F#2 E2 D#2"
for (const [who, notes] of band(riff, "E2", 3)) who.bar(37).phrase(notes, loose)
for (const [who, notes] of band(riffAgain, "E2", 3)) who.bar(41).phrase(notes, loose)
gallop.forEach((kick, i) => {
  const snare = i < 3 ? "......X...xo" : "..x.x.X.X.XX"
  kit.bar(37 + i).phrase(beat({
    kick, snare, crash2: i % 2 ? "......x....." : "X.....x.....", ride: "x.x.x.x.x.x.",
  }), loose)
  kit.bar(41 + i).phrase(beat({
    kick: i < 3 ? "X.xxX.X.xxX." : "X.X.X.X.X.X.", snare: i < 3 ? "......X....." : "X.X.X.XxXxXX",
    crash: "X.....x.....",
  }), loose)
})
lead.bar(37).phrase([
  [0, "D5", 3, 104, "bend"],
  [3, "Bb4", 1.5, 92], [4.5, "A4", 1.5, 94],
  [6, "G4", 1.5, 92], [7.5, "Eb5", 1.5, 106, "half-bend"],
  [9, "D5", 2.5, 104], [11.5, "C#5", 0.5, 92],
], loose)
lead.bar(41).phrase(gigue, by(15))
keys.bar(41).phrase(gigue, by(3))

// The chase once more, and now the guitar is above and the harpsichord below.
piece.section(45, "Chase, turned over")
chase(45, 3, -9)
for (const [who, notes] of band("E2 - - _ _ _", "E2", 3)) who.bar(53).phrase(notes, loose)
kit.bar(53).phrase(beat({
  kick: "X...........", snare: "X...........", crash: "X...........", crash2: "X...........",
}))
lead.bar(53).note("G5", 1.5, 112, "fall")
// The harpsichord gets the last word.
const word: Phrase = [
  [0, "D5", 0.25, 70], [0.25, "Eb5", 0.25, 62], [0.5, "D5", 0.25, 68], [0.75, "C5", 0.25, 62], [1, "Bb4", 0.5, 66],
  [1.5, "A4", 1, 70], [2.5, "G4", 0.5, 60],
]
keys.bar(54).phrase(word, loose)
keys.bar(55).chord(["G3", "D4", "G4"], 2.8, { velocity: 72, roll: 0.06 })

// Or so everyone thought. It has more to say, and the bass keeps the riff going underneath.
piece.section(56, "Encore")
bass.bar(56).phrase(single("G2 . D3 Bb2 . A2 | G2 F#2 G2 A2 . D3 | G2 . D3 Eb3 . C3 | D3 C3 Bb2 A2 G2 F#2", "G2"),
  by(-12))
bass.bar(60).phrase(single("G2 : D3 Bb2 . A2 | G2 F#2 G2 A2 : D3 | G2 . D3 Eb3 : C3 | D3 - D3 C3 Bb2 A2", "G2"),
  by(-12))
keys.bar(56).phrase([
  [0, "G5", 1, 98], [1, "D5", 0.5, 80], [1.5, "Bb5", 1, 96], [2.5, "A5", 0.5, 80],
  [3, "G5", 0.25, 92], [3.25, "A5", 0.25, 78], [3.5, "G5", 0.25, 82], [3.75, "F#5", 0.25, 78], [4, "G5", 0.5, 84],
  [4.5, "A5", 1, 94], [5.5, "D5", 0.5, 78],
  [6, "G5", 0.5, 96], [6.5, "Bb5", 0.5, 82], [7, "G5", 0.5, 82],
  [7.5, "C6", 0.5, 98], [8, "G5", 0.5, 80], [8.5, "Eb5", 0.5, 82],
  [9, "A5", 0.25, 98], [9.25, "G5", 0.25, 84], [9.5, "F#5", 0.25, 86], [9.75, "Eb5", 0.25, 84],
  [10, "D5", 0.25, 88], [10.25, "C5", 0.25, 82], [10.5, "Bb4", 0.25, 88], [10.75, "A4", 0.25, 82],
  [11, "G4", 0.25, 86], [11.25, "F#4", 0.25, 82], [11.5, "Eb4", 0.25, 84], [11.75, "D4", 0.25, 88],
], loose)
keys.bar(60).phrase([
  [0, "G4", 0.5, 94], [0.5, "Bb4", 0.5, 80], [1, "D5", 0.5, 82],
  [1.5, "G5", 0.5, 92], [2, "Bb5", 0.5, 88], [2.5, "A5", 0.5, 82],
  [3, "G5", 0.5, 94], [3.5, "F#5", 0.5, 80], [4, "G5", 0.5, 82],
  [4.5, "A5", 0.5, 94], [5, "F#5", 0.5, 80], [5.5, "D5", 0.5, 82],
  [6, "G5", 0.25, 94], [6.25, "A5", 0.25, 80], [6.5, "Bb5", 0.25, 84], [6.75, "A5", 0.25, 80], [7, "G5", 0.5, 88],
  [7.5, "Eb5", 0.25, 94], [7.75, "F5", 0.25, 80], [8, "G5", 0.25, 84], [8.25, "F5", 0.25, 80], [8.5, "Eb5", 0.5, 88],
  [9, "D5", 0.5, 94], [9.5, "F#5", 0.5, 84], [10, "A5", 0.5, 90],
  [10.5, "C6", 0.75, 102], [11.25, "Bb5", 0.25, 86], [11.5, "A5", 0.5, 92],
], loose)
// The chase for two hands: a turn at the top of each bar, thirds in the left.
const turns = ["Bb5 C6 A5 G5 D5", "G5 A5 F5 Eb5 C5", "A5 Bb5 G5 F5 C5", "F5 G5 Eb5 D5 Bb4", "G5 A5 F5 Eb5 Bb4",
  "Eb5 F5 D5 C5 A4"]
const thirds = ["Bb3 D4", "C4 Eb4", "A3 C4", "Bb3 D4", "G3 Bb3", "A3 C4"]
turns.forEach((turn, i) => {
  const [top, over, under, step, low] = names(turn)
  keys.bar(64 + i).phrase([
    [0, top, 0.25, 98], [0.25, over, 0.25, 82], [0.5, top, 0.25, 86], [0.75, under, 0.25, 82], [1, step, 0.5, 88],
    [1.5, low, 1, 94], [2.5, step, 0.5, 82],
  ], loose)
  keys.bar(64 + i).chord(names(thirds[i]), 1.3, { ...loose, velocity: 74 })
  keys.bar(64 + i).at(1.5).chord(names(thirds[i]), 1.3, { ...loose, velocity: 64 })
  const root = names("G2 C3 F2 Bb2 Eb2 A2")[i]
  bass.bar(64 + i).phrase(single(`${root} . : ${root} . ${root}`, root), by(-12))
})
bass.bar(70).phrase(single("D3 . D3 . D3 . | D3 - C3 Bb2 A2 F#2", "D3"), by(-12))
;["D5 F#5", "F#5 A5", "A5 C6"].forEach((pair, i) =>
  keys.bar(70).at(i).chord(names(pair), 0.9, { velocity: 90 + i * 6, ...loose }))
const runUp = names("D4 Eb4 F#4 G4 A4 Bb4 C5 D5 Eb5 F#5 G5 A5")
keys.bar(71).phrase(runUp.map((key, i) => [i / 4, key, 0.25, 78 + i * 2] as const), loose)
const patter = ["X.....x..x..", "X...x.x.....", "X.....x.x...", "X..x..x...x."]
patter.forEach((kick, i) => {
  kit.bar(56 + i).phrase(beat({ kick, stick: i === 3 ? "......x.x.x." : "......x.....", hat: "x.o.x.x.o.x." }), loose)
  kit.bar(60 + i).phrase(beat({ kick, snare: i === 3 ? "....o.x.xoxx" : "..o...x...o.", hat: "x.x.x.x.x.x." }), loose)
  kit.bar(64 + i).phrase(beat({ kick: gallop[i % 3], snare: "..o...X..o..", ride: "X.x.x.X.x.x." }), loose)
})
kit.bar(68).phrase(beat({ kick: gallop[0], snare: "......X..o.o", ride: "X.x.x.X.x.x." }), loose)
kit.bar(69).phrase(beat({ kick: gallop[2], snare: "..o...X.o.xx", ride: "X.x.x.X.x.x." }), loose)
kit.bar(70).phrase(beat({ kick: "X.......X...", snare: "....X.......", open: "X...X...X..." }), loose)
kit.bar(71).phrase(beat({ kick: "X.....X.....", snare: "X..xx.X.xxxx", floor: "..........XX" }), loose)

// Anything you can play. Two bars each, then one, then half of one, and every round is a third
// higher: G, B flat, C sharp, and E again, which is once around the circle and home.
piece.section(72, "Duel")
// A piece of a phrase, from one beat to another, and a phrase as the lead sings it, one note bent.
const cut = (rows: Phrase, from: number, to: number): Phrase =>
  rows.filter(([at]) => at >= from && at < to).map(([at, ...rest]) => [at - from, ...rest])
const sing = (rows: Phrase, bent = -1): Phrase =>
  rows.map(([at, key, long, loud = 90], i) => [at, key, long, loud + 12, i === bent ? "bend" : undefined])
const flourish: Phrase = [
  [0, "E4", 0.5, 94], [0.5, "G4", 0.25, 80], [0.75, "A4", 0.25, 80], [1, "B4", 0.5, 90],
  [1.5, "G4", 0.25, 90], [1.75, "A4", 0.25, 78], [2, "G4", 0.5, 82], [2.5, "F#4", 0.5, 80],
  [3, "E4", 0.25, 90], [3.25, "F#4", 0.25, 78], [3.5, "E4", 0.25, 82], [3.75, "D#4", 0.25, 78], [4, "E4", 0.5, 84],
  [4.5, "F#4", 0.25, 92], [4.75, "G4", 0.25, 80], [5, "F#4", 0.5, 84], [5.5, "B3", 0.5, 80],
]
const retort: Phrase = [
  [0, "G4", 1, 106, "bend"], [1, "B4", 0.5, 94], [1.5, "C5", 1, 110, "half-bend"], [2.5, "A4", 0.5, 94],
  [3, "B4", 0.25, 102], [3.25, "C5", 0.25, 92, "hammer"], [3.5, "A4", 0.25, 98], [3.75, "B4", 0.25, 92, "hammer"],
  [4, "G4", 0.5, 98], [4.5, "F#4", 0.5, 98], [5, "E4", 0.5, 94], [5.5, "D4", 0.5, 98],
]
const ask = "E2 . B2 G2 . F#2 | E2 D#2 E2 F#2 : B2"
const reply = "E2 . B2 C3 . A2 | B2 A2 G2 F#2 E2 D2"
keys.bar(72).phrase(cut(gigue, 0, 6), { ...by(3), softer: -14 })
bass.bar(72).phrase(single(ask), { ...by(-9), softer: 14 })
lead.bar(74).phrase(sing(cut(gigue, 6, 12), 2), { ...by(3), change: { 10: { pitch: "F4" } } })
for (const [who, notes] of band(reply, "E2", 3)) who.bar(74).phrase(notes, loose)
keys.bar(76).phrase(flourish, by(6))
bass.bar(76).phrase(single(ask), by(-6))
lead.bar(78).phrase(retort, by(6))
for (const [who, notes] of band(reply, "E2", 6)) who.bar(78).phrase(notes, loose)

keys.bar(80).phrase(cut(gigue, 0, 3), by(9))
bass.bar(80).phrase(single("E2 . B2 G2 . F#2"), by(-3))
lead.bar(81).phrase(sing(cut(gigue, 0, 3), 2), by(9))
for (const [who, notes] of band("E2 . B2 G2 . F#2", "E2", 9)) who.bar(81).phrase(notes, loose)
keys.bar(82).phrase(cut(gigue, 6, 9), by(9))
bass.bar(82).phrase(single("E2 . B2 C3 . A2"), by(-3))
lead.bar(83).phrase(sing(cut(gigue, 6, 9), 2), by(9))
for (const [who, notes] of band("E2 . B2 C3 . A2", "E2", 9)) who.bar(83).phrase(notes, loose)

keys.bar(84).phrase(cut(gigue, 0, 1.5), by(12))
lead.bar(84).at(1.5).phrase(sing(cut(gigue, 1.5, 3), 0), by(12))
keys.bar(85).phrase(cut(gigue, 6, 7.5), by(12))
lead.bar(85).at(1.5).phrase(sing(cut(gigue, 7.5, 9), 0), by(12))
for (const [who, notes] of band("_ _ _ G2 . F#2 | _ _ _ C3 . A2 | B2 A2 G2 F#2 E2 D#2 | B2 - _ _ _ _"))
  who.bar(84).phrase(notes, loose)
// Together at last, and straight down the stairs.
keys.bar(86).phrase(cut(gigue, 9, 12), by(12))
lead.bar(86).phrase(sing(cut(gigue, 9, 12)), by(12))
keys.bar(87).phrase(fallDown.map((key, i) => [i / 4, key, 0.25, 96 - i * 2] as const), by(-12))
for (const bar of [72, 76, 80, 82]) kit.bar(bar).phrase(beat({
  kick: "X...x.X...x.", snare: "......x...o.", hat: "x.x.x.x.x.x.",
}), loose)
for (const bar of [73, 77]) kit.bar(bar).phrase(beat({
  kick: "X.....X..x..", snare: "..o...x.xxxx", hat: "x.x.x.x.....",
}), loose)
for (const bar of [74, 78, 81, 83]) kit.bar(bar).phrase(beat({
  kick: gallop[bar % 3], snare: "......X...xo", open: "x.x.x.x.x.x.", crash: "X...........",
}), loose)
kit.bar(75).phrase(beat({ kick: gallop[3], snare: "....X...X.xx", open: "x.x.x.x.x.x." }), loose)
kit.bar(79).phrase(beat({ kick: gallop[3], snare: "..X...X.XxXx", china: "X...X...X..." }), loose)
for (const bar of [84, 85]) kit.bar(bar).phrase(beat({
  kick: "......X.x.X.", snare: "......X...xx", crash2: "......X.....", foot: "x.x.x.......",
}), loose)
kit.bar(86).phrase(beat({ kick: gallop[3], snare: "X.X.X.X.XxXx", crash: "X.....X....." }), loose)
kit.bar(87).phrase(beat({ kick: "X...........", snare: "X...........", crash2: "X..........." }), loose)

// The riff comes back through the door one player at a time: bass, guitars, harpsichord, lead.
// Each newcomer has the tune, and whoever had it before steps aside into this second melody.
piece.section(88, "One at a time")
const aside: Phrase = [
  [0, "G4", 1.5, 92], [1.5, "E4", 1, 88], [2.5, "D#4", 0.5, 82],
  [3, "B3", 1.5, 90], [4.5, "D#4", 0.5, 84], [5, "E4", 0.5, 82], [5.5, "F#4", 0.5, 86],
  [6, "G4", 1.5, 92], [7.5, "A4", 1, 92], [8.5, "C5", 0.5, 86],
  [9, "B4", 1.5, 94], [10.5, "A4", 0.5, 86], [11, "G4", 0.5, 84], [11.5, "F#4", 0.5, 86],
]
bass.bar(88).phrase(gigue, by(-24))
bass.bar(92).phrase(aside, by(-29))
for (const guitar of [left, right]) {
  guitar.bar(92).phrase(gigue, { ...by(-17), change: { 19: { pitch: "A2" } } })
  guitar.bar(96).phrase(aside, by(-12))
}
bass.bar(96).phrase(single("E2 - . E2 - B2 | E2 - . B2 - - | E2 - . A2 - - | B2 - - B2 - D#3"), by(-12))
for (const octave of [0, 12]) keys.bar(96).phrase(gigue, by(octave))
keys.bar(100).phrase(aside, by(-5))
lead.bar(100).phrase(sing(gigue, 2), { ...by(7), change: { 19: { pitch: "A4" } } })
for (const [who, notes] of band("B2 . : B2 . F#2 | B2 . . F#2 - - | B2 . : E2 - - | B2 - - F#2 B2 A2", "B2"))
  who.bar(100).phrase(notes, loose)
patter.forEach((kick, i) => {
  kit.bar(88 + i).phrase(beat({ foot: "x.....x.....", floor: i === 3 ? "....o.o.o.x." : "....o.....o." }), loose)
  kit.bar(92 + i).phrase(beat({
    kick, stick: "......x.....", hat: "x.o.x.x.o.x.", floor: i === 3 ? "........x.xx" : "............",
  }), loose)
  kit.bar(96 + i).phrase(beat({ kick, snare: i === 3 ? "......X.xxXX" : "..o...X...o.", ride: "x.x.x.x.x.x." }),
    loose)
  kit.bar(100 + i).phrase(beat({
    kick: gallop[i], snare: i === 3 ? "....X.X.X.XX" : "......X...xo", open: "x.x.x.x.x.x.",
    ...(i % 2 ? {} : { crash: "X..........." }),
  }), loose)
})
// D again, the same wrong door, and this time everybody leans on it.
for (const [who, notes] of band("D2 . . D2 . . | D2 . : D2 . : | D2 . D2 . D2 . | D2 D2 D2 D2 _ _", "D2", 0, [0, 12]))
  who.bar(104).phrase(notes, loose)
;["D5 F#5 A5", "D5 G5 Bb5", "F#5 A5 C6"].forEach((hand, i) => keys.bar(104 + i).phrase(roll(hand), loose))
keys.bar(107).phrase([[0, "C6", 0.5, 100], [0.5, "A5", 0.5, 94], [1, "F#5", 0.5, 96], [1.5, "D5", 0.5, 100]], loose)
lead.bar(104).phrase([
  [0, "A4", 1.5, 98], [1.5, "D5", 1.5, 100],
  [3, "G5", 1.5, 102], [4.5, "Bb5", 1.5, 106, "half-bend"],
  [6, "A5", 1.5, 104], [7.5, "F#5", 1.5, 104],
  [9, "C6", 2, 114, "bend"],
], loose)
kit.bar(104).phrase(beat({ kick: "X.....X.....", snare: "o.o.o.o.o.o.", crash: "X..........." }), loose)
kit.bar(105).phrase(beat({ kick: "X.....X.....", snare: "x.o.x.x.o.x." }), loose)
kit.bar(106).phrase(beat({ kick: "X...X...X...", snare: "xoxoxxxoxoxx" }), loose)
kit.bar(107).phrase(beat({ kick: "X.X.X.X.....", snare: "X.X.X.X.....", crash2: "......X....." }), loose)

// Everything at once, with a second lead guitar under the first.
piece.section(108, "Riff, everybody")
for (const [who, notes] of band(riff, "E2", 3)) who.bar(108).phrase(notes, loose)
for (const [who, notes] of band(riffAgain, "E2", 3)) who.bar(112).phrase(notes, loose)
const under = names("B3 F#4 E4 D#4 B3 A#3 B3 C#4 F#3 B3 F#4 G4 E4 F#4 E4 D4 C#4 B3 A#3")
const below = gigue.map(([at, , long, loud], i) => [at, under[i], long, loud] as const)
lead.bar(108).phrase(sing(gigue), by(15))
lead.bar(112).phrase(sing(gigue, 2), by(15))
second.bar(112).phrase(sing(below), by(15))
sparkle(108, -9)
keys.bar(111).phrase(cut(gigue, 9, 12), by(3))
keys.bar(112).phrase(gigue, by(3))
const thunder = ["X.xxX.X.xxX.", "X.xxX.X.X.xx", "X.xxX.X.xxX.", "X.X.X.X.X.X."]
thunder.forEach((kick, i) => {
  kit.bar(108 + i).phrase(beat({
    kick: gallop[i], snare: i < 3 ? "......X...xo" : "..x.X.X.xxXX",
    crash: i % 2 ? "......x....." : "X.....x.....", ride: "x.x.x.x.x.x.",
  }), loose)
  kit.bar(112 + i).phrase(beat({
    kick, snare: i < 3 ? "......X....x" : "X.xxX.X.XxXX", crash2: "X.....x.....",
  }), loose)
})

piece.section(116, "Chase, last lap")
chase(116, 3, -9, thunder)
// One more step up, E flat and F, and then all of them walk to the door in step.
for (const [who, notes] of band("C3 . : C3 . . | D3 . : D3 . . | E2 D#2 E2 F#2 G2 A2 | B2 . B2 . D#3 -", "E2", 3))
  who.bar(124).phrase(notes, loose)
lead.bar(124).phrase([
  [0, "Bb5", 3, 110, "bend"],
  [3, "C6", 3, 112, "bend"],
  [6, "G5", 0.5, 104], [6.5, "F#5", 0.5, 98], [7, "G5", 0.5, 102],
  [7.5, "A5", 0.5, 104], [8, "Bb5", 0.5, 106], [8.5, "C6", 0.5, 108],
  [9, "D6", 1, 114, "bend"], [10, "A5", 1, 108], [11, "F#5", 1, 112],
], loose)
second.bar(124).phrase([[0, "G5", 3, 104], [3, "A5", 3, 106]], loose)
;["Eb4 G4 Bb4", "F4 A4 C5"].forEach((hand, i) => keys.bar(124 + i).phrase(roll(hand), loose))
keys.bar(126).phrase([
  [0, "G4", 0.5, 98], [0.5, "F#4", 0.5, 90], [1, "G4", 0.5, 92],
  [1.5, "A4", 0.5, 96], [2, "Bb4", 0.5, 96], [2.5, "C5", 0.5, 98],
  [3, "D5", 1, 102], [4, "A4", 1, 96], [5, "F#4", 1, 98],
], loose)
for (const bar of [124, 125]) kit.bar(bar).phrase(beat({
  kick: thunder[0], snare: "......X...xx", crash: "X.....X.....",
}), loose)
kit.bar(126).phrase(beat({ kick: "X.X.X.X.X.X.", snare: "x.x.x.X.X.X.", china: "X.....X....." }), loose)
kit.bar(127).phrase(beat({
  kick: "X...X...X...", snare: "X.xxX.xxX...", high: "..........x.", floor: "...........x",
  crash2: "X...X...X...",
}), loose)
for (const [who, notes] of band("E2 - - _ _ _", "E2", 3)) who.bar(128).phrase(notes, loose)
kit.bar(128).phrase(beat({
  kick: "X...........", snare: "X...........", crash: "X...........", crash2: "X...........",
}))
lead.bar(128).note("G5", 1.5, 112, "fall")

// The real last word, slower, with a proper trill and a smile: the last chord is G major.
piece.section(129, "Curtsy, for real")
piece.tempo(129, 150)
keys.bar(129).phrase([
  ...word.slice(0, 5), [1.5, "A4", 0.25, 72], [1.75, "Bb4", 0.25, 62], [2, "A4", 0.25, 66], [2.25, "Bb4", 0.25, 60],
  [2.5, "A4", 0.25, 64], [2.75, "F#4", 0.25, 64], [1.5, "D3", 1.4, 62],
], loose)
keys.bar(130).chord(["G2", "D3", "B3", "D4", "G4"], 11.8, { velocity: 72, roll: 0.08 })

export default piece
