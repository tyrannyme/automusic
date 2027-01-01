import { song, pitch, type Phrase, type Pitch } from "automusic"

// A fallen king in a ruined cathedral, in D minor.
// Five beats to the bar, felt as 3 + 3 + 2 + 2 eighths.
// The lament never hurries. When the tempo doubles, its notes double too,
// so the king walks at the same pace while the storm runs under him.
// Only at the very end does he slow down.
const king = song("Crown of Lead", { bpm: 70, meter: [5, 4], bars: 63, room: 0.4, reverb: "hall", seed: 9 })

king.section(1, "The nave")
king.section(4, "Lament")
king.section(8, "He stands")
king.section(9, "Storm")
king.section(13, "Lament in the storm")
king.section(21, "Second phase")
king.section(25, "One player left")
king.section(29, "The dark verse")
king.section(33, "He stands again")
king.section(41, "Lament in F minor")
king.section(49, "From below")
king.section(53, "The climb")
king.section(57, "The fall")
king.section(61, "Last bell")

// The tempo leans: it broadens before each door and pushes once through it.
king.tempo(4, 78)
king.tempo(6, 80)
king.tempo(7, 71)
king.tempo(8, 84)
king.tempo(9, 150)
king.tempo(13, 148)
king.tempo(17, 152)
king.tempo(20, 140)
king.tempo(21, 158)
king.tempo(24, 142)
king.tempo(25, 56)
king.tempo(29, 68)
king.tempo(32, 62)
king.tempo(33, 146)
king.tempo(37, 150)
king.tempo(40, 142)
king.tempo(41, 158)
king.tempo(53, 160)
king.tempo(56, 140)
king.tempo(57, 64)
king.tempo(59, 60)
king.tempo(60, 52)
king.tempo(61, 56)

// THE LAMENT. A leap of a sixth, then a long way down. The fifth (A) slips
// to a tritone (Ab), and the tune falls through the flat second (Eb).
const lament: Phrase = [
  [0, "D4", 1.5, 72], [1.5, "Bb4", 2.5, 88], [4, "A4", 0.9, 76],
  [5, "G4", 1.5, 78], [6.5, "Ab4", 1, 86], [7.5, "F4", 1.5, 82], [9, "Eb4", 0.8, 80],
  [10, "F4", 1.5, 82], [11.5, "E4", 1, 76], [12.5, "C#4", 2.3, 84],
  [15, "D4", 4.4, 74],
]
// In the storm the last note climbs a step, E, and lifts the music into F minor.
const wide = (rows: Phrase): Phrase => rows.map(([at, key, length, force]) => [at * 2, key, length * 2, force])
const rising: Phrase = [...wide(lament.slice(0, 10)), [30, "D4", 4.8, 84], [35, "E4", 4.6, 94]]
const higher: Phrase = [
  [0, "F4", 3, 90], [3, "Db5", 5, 104], [8, "C5", 1.9, 94],
  [10, "Bb4", 3, 96], [13, "Cb5", 2, 104], [15, "C5", 3.5, 110],
]

// THE ROAD. One chord for each half bar of the lament: bass, then three voices.
// Bb, Eb and Ab fall by fifths until the bass is a tritone from home.
const road: Pitch[][] = [
  ["D2", "A2", "D3", "F3"], ["Bb1", "Bb2", "D3", "F3"],
  ["Eb2", "Bb2", "Eb3", "G3"], ["Ab1", "C3", "Eb3", "Ab3"],
  ["G1", "Bb2", "D3", "G3"], ["A1", "Bb2", "C#3", "G3"],
  ["Bb1", "Ab2", "D3", "F3"], ["C2", "Bb2", "Db3", "E3"],
]
const second: Pitch[][] = [
  ["F1", "C3", "F3", "Ab3"], ["Db2", "Ab2", "Db3", "F3"],
  ["Gb1", "Bb2", "Db3", "Gb3"], ["C2", "Bb2", "Db3", "Gb3"],
]
// Before the tune arrives: chords a flat second and a tritone away, over a D that won't move.
const wall: Pitch[][] = [
  ["D2", "Bb2", "Eb3", "G3"], ["D2", "C3", "Eb3", "Ab3"],
  ["D2", "Bb2", "Eb3", "G3"], ["D2", "C#3", "G3", "Bb3"],
]
// The dark verse has the same tune over a bass that sinks by semitones, D down to Ab.
const sinking: Pitch[][] = [
  ["D2", "A2", "F3"], ["C#2", "G2", "E3"], ["C2", "G2", "Eb3"], ["B1", "A2", "Eb3"],
  ["Bb1", "Ab2", "D3"], ["A1", "G2", "Bb2"], ["Ab1", "F2", "B2"], ["A1", "G2", "Bb2"],
]
// Under the last ascent: three major chords, each a semitone higher, then the door back to D minor.
const ladder: Pitch[][] = [
  ["F1", "Ab2", "Db3", "F3"], ["F#1", "A2", "D3", "F#3"],
  ["G1", "Bb2", "Eb3", "G3"], ["A1", "Bb2", "C#3", "G3"],
]
const lift = (rows: Pitch[][], by: number): Pitch[][] => rows.map((chord) => chord.map((key) => pitch(key) + by))
const upper = (chord: Pitch[]) => chord.slice(1)
const tenor = (key: Pitch) => pitch(key) + (pitch(key) < 36 ? 12 : 0) // for cellos and organ

// THE ORCHESTRA
const bell = king.part("Bell", "freepats-tubular-bells", { gain: -7, pan: 22 })
const men = king.part("Low voices", "voice-oohs", { gain: -5, pan: -12 })
const choir = king.part("Choir", "freepats-choir", { gain: -9, pan: 8 })
const organ = king.part("Organ", "freepats-church-organ", { gain: -15 })
const horns = king.part("Horns", "concert-horn", { gain: 1, pan: -24 })
const firstHorn = king.part("First horn", "neural-horn", { gain: -3, pan: -18 })
const trumpets = king.part("Trumpets", "concert-trumpet-vibrato", { gain: 2, pan: 20 })
const trombones = king.part("Trombones", "concert-trombone", { gain: -1, pan: 28 })
const tuba = king.part("Tuba", "concert-tuba", { gain: -2, pan: 16 })
const violins = king.part("Violins", "concert-violins", { gain: 2, pan: -26 })
const shiver = king.part("Violins, tremolo", "concert-violins-tremolo", { gain: -5, pan: -22 })
const clarinet = king.part("Clarinet", "concert-clarinet", { gain: -2, pan: 6 })
const bassoon = king.part("Bassoon", "concert-bassoon-vibrato", { gain: 0, pan: 14 })
const violas = king.part("Violas", "concert-violas", { gain: -5, pan: 8 })
const cellos = king.part("Cellos", "concert-cellos", { gain: 0, pan: 18 })
const basses = king.part("Basses", "concert-double-bass", { gain: -3, pan: 24 })
const growl = king.part("Basses, tremolo", "concert-double-bass-tremolo", { gain: -4, pan: 24 })
const bowsHigh = king.part("Violas, spiccato", "concert-violas-spiccato", { gain: -5, pan: -6 })
const bowsTop = king.part("Violins, spiccato", "concert-violins-spiccato", { gain: -5, pan: -28 })
const bowsLow = king.part("Cellos, spiccato", "concert-cellos-spiccato", { gain: -5, pan: 16 })
const timpani = king.part("Timpani", "concert-timpani", { gain: 0, pan: -6 })
const roll = king.part("Timpani roll", "concert-timpani-roll", { gain: -5, pan: -6 })
const drum = king.part("Bass drum", "concert-bass-drum", { gain: -3 })
const thunder = king.part("Bass drum roll", "concert-bass-drum-roll", { gain: -5 })
const crash = king.part("Cymbals", "concert-cymbal", { gain: -6, pan: 12 })
const swell = king.part("Cymbal swell", "concert-cymbal-swell", { gain: -10, pan: 12 })
const cello = king.part("Solo cello", "neural-cello", { gain: 1 })

// Expression moves in straight lines between its points: a swell is written, not hoped for.
type Players = typeof men
const shape = (players: Players, from: number, ...points: [number, number][]) => {
  for (const [at, level] of points) players.bar(from).at(at).expression(level)
}

// BARS 1-3, THE NAVE. A bell, one low organ pipe, and voices far away.
bell.bar(1).note("D4", 5, 50)
bell.bar(3).note("D4", 5, 56)
growl.bar(1).phrase([[0, "D2", 9.8, 46], [10, "D2", 4.9, 52]])
shape(growl, 1, [0, 30], [4, 78], [9, 50], [14.5, 96], [15, 110])
basses.bar(2).phrase([[0, "D2", 5, 40], [5, "D2", 4.9, 44]])
organ.bar(1).note("D2", 14, 44)
const chant: Phrase = [
  [0, "D3", 3, 48], [3, "Eb3", 2, 54], [5, "D3", 2.6, 48],
  [8, "D3", 1.5, 52], [9.5, "F3", 1, 56], [10.5, "Eb3", 1.4, 52],
]
men.bar(1).at(3).phrase(chant)
choir.bar(1).at(3).phrase(chant, { softer: 26 })
for (const players of [men, choir]) shape(players, 1, [3, 60], [7, 100], [10, 62], [12, 104], [14.9, 70], [15, 127])
shiver.bar(3).phrase([[0, "A4", 4.9, 40], [0, "Bb4", 4.9, 38]])
shape(shiver, 3, [0, 15], [3.5, 84], [4.9, 24])

// BARS 4-7, LAMENT. Horns and cellos an octave apart, with room to breathe.
horns.bar(4).phrase(lament, { softer: 8 })
firstHorn.bar(4).phrase(lament, { softer: 8 })
cellos.bar(4).phrase(lament, { transpose: -12, softer: 4, humanize: { ms: 8, velocity: 2 } })
// Each line leans into its longest note and lets go of it.
for (const players of [horns, firstHorn, cellos]) {
  shape(players, 4, [0, 92], [2.6, 127], [5, 98], [7, 124], [9.9, 90], [13.6, 127], [15, 120], [19.4, 98], [20, 127])
}
road.forEach((chord, half) => {
  const here = half * 2.5
  const force = 42 + half * 2
  violas.bar(4).at(here).chord(half === 7 ? ["Bb3", "E4"] : chord.slice(2).map((key) => pitch(key) + 12), 2.45, { velocity: force })
  basses.bar(4).at(here).note(half === 7 ? "A1" : chord[0], 2.45, force + 6)
  if (half % 2 === 0) timpani.bar(4).at(here).note(half === 4 ? "G2" : "D3", 1, 34 + half * 3)
  if (half >= 4) trombones.bar(4).at(here).chord(half === 7 ? ["E3", "G3"] : upper(chord).slice(1), 2.3, { velocity: force - 18 })
})
men.bar(6).phrase([[0, "G3", 2.4, 44], [2.5, "A3", 2.4, 48], [5, "Bb3", 2.4, 50], [7.5, "A3", 2.4, 50]])
bell.bar(7).note("D4", 5, 58)

// BAR 8, HE STANDS. Every roll leads into the downbeat of the storm.
roll.bar(8).note("A2", 5, 104)
thunder.bar(8).note("D2", 5, 100)
swell.bar(8).note("D4", 5, 100)
growl.bar(8).chord(["A1", "Bb1"], 5, { velocity: 92 })
shiver.bar(8).chord(["C#5", "G5", "Bb5"], 5, { velocity: 84 })
for (const players of [roll, thunder, growl, shiver]) shape(players, 8, [0, 30], [2.5, 66], [4.9, 127])
trombones.bar(8).at(2.5).chord(["Bb2", "C#3", "G3"], 2.3, { velocity: 88 })
shape(trombones, 8, [2.4, 127], [2.5, 40], [4.7, 127], [17.9, 127], [18, 62], [20, 127])

// BARS 9-24, STORM. Ten short bows a bar: 3 + 3 + 2 + 2.
// Bows speak a moment after they move, so they start ahead of the drums.
// The violins are the slowest to speak.
const early = 0.12
const heads = [0, 3, 6, 8]
const riff = ["D2", "D2", "Eb2", "D2", "D2", "F2", "D2", "Ab2", "G2", "Eb2"] as Pitch[]
const weave = [2, 1, 0, 2, 1, 0, 2, 1, 2, 0]

const drumRun = (bar: number) =>
  [3.5, 4, 4.25, 4.5, 4.75].forEach((at, n) => drum.bar(bar).at(at).note("C2", 0.25, 78 + n * 9))

// One bar of storm for each chord, with its kettledrum. Before a tune arrives the strings
// play the riff and the brass strikes. Under a tune everyone makes room.
// In a bar of breath, all but the drums stop a beat early.
type Play = { riff?: number, breath?: number, brass?: boolean } // riff: how many semitones above D
const storm = (from: number, chords: Pitch[][], kettles: Pitch[], play: Play) =>
  chords.forEach((chord, i) => {
    const bar = from + i
    const tune = play.riff === undefined
    const breath = bar === play.breath
    for (let eighth = 0; eighth < (breath ? 8 : 10); eighth++) {
      const force = (heads.includes(eighth) ? 112 : 82) - (tune ? 6 : 0)
      const bow = eighth / 2 - early
      const line = pitch(riff[eighth]) + (play.riff ?? 0)
      bowsLow.bar(bar).at(bow).note(tune ? tenor(chord[0]) + (eighth % 3 === 2 && eighth < 6 ? 12 : 0) : line, 0.4, force)
      bowsHigh.bar(bar).at(bow).note(pitch(upper(chord)[weave[eighth]]) + 12, 0.4, force - 6)
      if (!tune) bowsTop.bar(bar).at(bow - early).note(line + 36, 0.4, force - 2 + i * 3)
    }
    // Low brass: hard blows before the tune, long chords under it.
    const blows = tune ? [[0, 2.8], [3, breath ? 0.9 : 1.9]] : [[0, 0.9], [1.5, 0.9], [3, 0.8]]
    if (play.brass !== false) for (const [at, length] of blows) {
      trombones.bar(bar).at(at).chord(upper(chord), length, { velocity: tune ? 78 - at * 2 : 116 })
      tuba.bar(bar).at(at).note(chord[0], length, tune ? 92 : 116)
    }
    basses.bar(bar).note(chord[0], breath ? 3.8 : 4.9, 92)
    organ.bar(bar).chord([...new Set([tenor(chord[0]), ...upper(chord).map(pitch)])], 2.2, { velocity: 84 }) // its pipes ring on

    // Drums: the four heads of the bar, and a run into every fourth one.
    for (const [at, force] of [[0, 118], [1.5, 96], [3, 106], [4, 90]]) timpani.bar(bar).at(at).note(kettles[i], 0.5, tune ? force - 6 : force)
    drum.bar(bar).note("C2", 1, 118)
    drum.bar(bar).at(3).note("C2", 0.5, 98)
    if (bar % 4 === 0) drumRun(bar)
  })

// Five kettledrums are enough: each bar takes the root or a note close by.
storm(9, wall, ["D3", "D3", "D3", "D3"], { riff: 0, breath: 12 })
storm(13, road, ["D3", "Bb2", "Eb3", "Eb3", "G2", "G2", "Bb2", "C3"], { breath: 20 })
storm(21, second, ["F2", "F2", "Bb2", "C3"], {})
for (const [bar, force] of [[9, 92], [13, 112], [17, 92], [21, 112], [23, 92]]) crash.bar(bar).note("C4", 4, force)
for (const bar of [12, 20]) swell.bar(bar).note("D4", 5, 96)

// BARS 13-20. The lament at its old pace: trumpets and horns, with violins an octave above.
for (const [players, up, softer] of [
  [trumpets, 0, -22], [horns, 0, -22], [firstHorn, 0, -16], [violins, 12, -24],
] as [Players, number, number][]) {
  players.bar(13).phrase(rising, { transpose: up, softer: softer + 2 })
  players.bar(21).phrase(higher, { transpose: up, softer: softer + 6 })
}
for (const players of [trumpets, horns, firstHorn, violins]) {
  shape(players, 13, [0, 127], [3, 100], [7.5, 127], [10, 108], [14.5, 127], [20, 104], [24, 127], [30, 100], [39.5, 127])
}
// The choir waits for the tune's second half, then stays to the end.
choir.bar(17).phrase(rising.slice(6).map(([at, ...rest]) => [at - 20, ...rest]) as Phrase, { transpose: 12, softer: -6 })
choir.bar(21).phrase(higher, { transpose: 12, softer: -6 })
men.bar(21).phrase([[0, "F3", 4.8, 96], [5, "Ab3", 4.8, 96], [10, "Bb3", 4.8, 98], [15, "Bb3", 3.5, 104]])

// BARS 25-28, ONE PLAYER LEFT. The storm breaks off on a chord that goes nowhere,
// and a cello says the whole lament alone, freely, over a bell.
bell.bar(25).note("D4", 5, 70)
cello.bar(25).at(0.5).phrase([
  [0, "D3", 1, 58], [1, "Bb3", 2, 72], [3, "A3", 1.5, 52],
  [5, "G3", 1.5, 60], [6.5, "Ab3", 1.2, 72], [7.7, "F3", 1.3, 62], [9, "Eb3", 0.9, 54],
  [10.2, "F3", 1.5, 66], [11.7, "E3", 0.9, 58], [12.6, "C#3", 2, 64],
  [15, "D3", 3.2, 52],
])
bell.bar(27).note("D4", 5, 54)
men.bar(28).at(2.5).note("A3", 2.4, 40) // a voice picks up where the cello stops

// BARS 29-32, THE DARK VERSE. Low winds take the tune down an octave. The bass sinks under it.
clarinet.bar(29).phrase(lament, { transpose: -12, softer: -4 })
bassoon.bar(29).phrase(lament, { transpose: -12, softer: -2 })
for (const players of [clarinet, bassoon]) {
  shape(players, 29, [0, 88], [2.6, 124], [5, 94], [7, 124], [9.9, 88], [13.6, 127], [19.4, 112])
}
sinking.forEach((chord, half) => {
  const here = half * 2.5
  basses.bar(29).at(here).note(chord[0], 2.45, 46 + half * 2)
  cellos.bar(29).at(here).chord(upper(chord), 2.45, { velocity: 38 + half })
  drum.bar(29).at(here).note("C2", 1, 34 + half * 3)
})
men.bar(29).at(2.5).phrase([
  [0, "A3", 2.4, 42], [2.5, "G3", 4.9, 46], [7.5, "F3", 2.4, 46],
  [10, "E3", 2.4, 50], [12.5, "F3", 2.4, 50], [15, "E3", 2.4, 52],
])

// BARS 33-40, HE STANDS AGAIN. The riff returns from nothing, one section at a time,
// and the leap of a sixth is called from D, from Eb and from E, until only F is left.
const call: Phrase = [[0, "D4", 3, 78], [3, "Bb4", 5, 92], [8, "A4", 1.8, 82]]
for (let n = 0; n < 8; n++) {
  const bar = 33 + n
  const step = n < 4 ? 0 : n < 6 ? 1 : -2 // D, then Eb, then C
  for (let eighth = 0; eighth < (n === 7 ? 8 : 10); eighth++) {
    const force = (heads.includes(eighth) ? 62 : 44) + n * 7
    const bow = eighth / 2 - early
    const line = pitch(riff[eighth]) + step
    bowsLow.bar(bar).at(bow).note(line, 0.4, force)
    if (n >= 2) bowsHigh.bar(bar).at(bow).note(line + 24, 0.4, force - 8)
    if (n >= 4) bowsTop.bar(bar).at(bow - early).note(line + 36, 0.4, force - 6)
  }
  basses.bar(bar).note(pitch("D2") + step, n === 7 ? 3.8 : 4.9, 50 + n * 6)
  for (const at of n < 4 ? [0] : [0, 3]) drum.bar(bar).at(at).note("C2", 0.5, 52 + n * 8 - at * 3)
  if (n >= 2) for (const at of [0, 1.5, 3, 4]) timpani.bar(bar).at(at).note(pitch("D3") + step, 0.5, 46 + n * 8 - at * 3)
}
horns.bar(35).phrase(call, { softer: 4 })
horns.bar(37).phrase(call, { transpose: 1, softer: -6 })
trumpets.bar(37).phrase(call, { transpose: 1, softer: 0 })
for (const players of [horns, trumpets, firstHorn]) {
  players.bar(39).phrase(call.slice(0, 2), { transpose: 2, softer: -18, change: { 2: { length: 5.8 } } })
}
trombones.bar(37).chord(["Bb2", "Eb3", "Gb3"], 9.8, { velocity: 80 })
trombones.bar(39).chord(["Bb2", "Db3", "E3"], 8.8, { velocity: 98 })
shape(trombones, 37, [0, 50], [9.8, 110], [10, 64], [18.8, 127])
tuba.bar(39).note("C2", 8.8, 92)
drumRun(40)
roll.bar(40).note("C3", 5, 100)
swell.bar(40).note("D4", 5, 100)
shape(roll, 40, [0, 24], [4.9, 127])

// Cymbals mark the doors of the second storm.
for (const [bar, force] of [[41, 116], [45, 96], [49, 104], [53, 108], [55, 96], [57, 120], [59, 108]]) crash.bar(bar).note("C4", 4, force)

// BARS 41-48, LAMENT IN F MINOR. Complete this time. Trumpets, violins and choir carry it. The horns answer with a tune of their own that moves whenever it holds still.
storm(41, [...lift(road.slice(0, 7), 3), road[7]], ["F2", "F2", "Bb2", "Eb3", "Bb2", "C3", "F2", "C3"], {})
for (const [players, up, softer] of [
  [trumpets, 3, -32], [firstHorn, 3, -26], [violins, 15, -34], [violins, 3, -30], [choir, 15, -24],
] as [Players, number, number][]) players.bar(41).phrase(rising, { transpose: up, softer })
const answer: Phrase = [
  [1.5, "C4", 1.5, 92], [3, "Ab3", 1.9, 88],
  [5, "F3", 1.5, 90], [6.5, "Ab3", 1.5, 94], [8, "Db4", 1, 98], [9, "Eb4", 0.9, 100],
  [10, "Gb4", 3, 106], [13, "Eb4", 1.9, 98],
  [15, "Eb4", 1.5, 98], [16.5, "Db4", 1.5, 94], [18, "B3", 1.9, 92],
  [20, "Bb3", 3, 94], [23, "Db4", 1.9, 98],
  [25, "Bb3", 1.5, 96], [26.5, "C4", 1.5, 98], [28, "Db4", 1, 102], [29, "E4", 0.9, 104],
  [30, "F4", 1.5, 106], [31.5, "Ab4", 1.5, 110], [33, "Cb5", 1.9, 112],
  [35, "Bb4", 3, 112], [38, "Db5", 1.9, 116],
]
horns.bar(41).phrase(answer)

// BARS 49-52, FROM BELOW. Trombones, horns and cellos drag the tune into the crypt
// while trumpets strike above it.
storm(49, lift(wall, 3), ["F2", "F2", "F2", "F2"], { riff: 3, brass: false })
for (const [players, up, softer] of [
  [trombones, -12, -16], [horns, -12, -16], [cellos, -12, -12], [tuba, -24, -10],
] as [Players, number, number][]) {
  players.bar(49).phrase(higher, { transpose: up, softer })
}
lift(wall, 15).forEach((chord, i) => {
  for (const at of [0, 1.5, 3]) trumpets.bar(49 + i).at(at).chord(upper(chord), 0.7, { velocity: 84 })
})

// BARS 53-56, THE CLIMB. The leap of a sixth again, a semitone higher every bar.
storm(53, ladder, ["F2", "D3", "Eb3", "G2"], { breath: 56 })
const leaps: Phrase = [
  [0, "F4", 3, 100], [3, "Db5", 1.9, 108], [5, "F#4", 3, 104], [8, "D5", 1.9, 112],
  [10, "G4", 3, 108], [13, "Eb5", 1.9, 116], [15, "A4", 1.5, 112], [16.5, "C#5", 1.5, 116], [18, "E5", 1.9, 120],
]
for (const [players, up, softer] of [
  [trumpets, 0, -6], [horns, 0, -6], [firstHorn, 0, 0], [violins, 12, -6], [violins, 0, -4], [choir, 12, 4],
] as [Players, number, number][]) players.bar(53).phrase(leaps, { transpose: up, softer })
roll.bar(56).note("A2", 5, 110)
shape(roll, 56, [0, 30], [4.9, 127])

// BARS 57-60, THE FALL. Home in D minor, and for the first time the king slows down.
// No more short bows: the whole orchestra leans on every half bar.
for (const [players, up, softer] of [
  [trumpets, 0, -36], [horns, 0, -36], [firstHorn, 0, -34], [violins, 12, -38], [violins, 0, -38],
  [choir, 12, -34], [choir, 0, -30], [cellos, -12, -30],
] as [Players, number, number][]) players.bar(57).phrase(lament, { transpose: up, softer })
const falling = [...road.slice(0, 7), wall[1]] // the last chord is one the storm began with
const tolls: Pitch[] = ["D3", "Bb2", "Eb3", "Eb3", "G2", "G2", "Bb2", "D3"]
falling.forEach((chord, half) => {
  const here = half * 2.5
  const length = half === 7 ? 2.2 : 2.4
  trombones.bar(57).at(here).chord(upper(chord), length, { velocity: 88 + half * 3 })
  tuba.bar(57).at(here).note(chord[0], length, 106)
  basses.bar(57).at(here).note(chord[0], length, 108)
  organ.bar(57).at(here).chord([...new Set([tenor(chord[0]), ...upper(chord).map(pitch)])], 1.8, { velocity: 96 })
  shiver.bar(57).at(here).chord(upper(chord).slice(1).map((key) => pitch(key) + 24), length, { velocity: 92 })
  violas.bar(57).at(here).chord(chord.slice(2).map((key) => pitch(key) + 12), length, { velocity: 96 })
  timpani.bar(57).at(here).note(tolls[half], 1, 118)
  timpani.bar(57).at(here + 2).note(tolls[half], 0.4, 88)
  drum.bar(57).at(here).note("C2", 1, 120)
})
for (const bar of [57, 59]) bell.bar(bar).note("D4", 5, 104)
thunder.bar(57).note("D2", 20, 104)
shape(thunder, 57, [0, 70], [4.9, 110], [5, 70], [9.9, 110], [10, 80], [17, 90], [19.7, 127])
men.bar(57).phrase([
  [0, "F3", 4.8, 112], [5, "G3", 2.4, 112], [7.5, "Ab3", 2.4, 112],
  [10, "G3", 4.8, 114], [15, "F3", 2.4, 114], [17.5, "Eb3", 2.2, 116],
])
// The last chord: the tune ends on D, and everything around it is a tritone wrong.
trumpets.bar(60).at(2.5).chord(["Ab4", "D5"], 2.2, { velocity: 124 })
violins.bar(60).at(2.5).chord(["Ab5", "D6"], 2.2, { velocity: 122 })
choir.bar(60).at(2.5).note("Ab4", 2.2, 112)
roll.bar(60).at(2.5).note("D3", 2.2, 120)
crash.bar(60).at(2.5).note("C4", 2.2, 116)

// BARS 61-63, LAST BELL. The opening comes back. The voice stops a semitone from home.
bell.bar(61).note("D4", 10, 66)
organ.bar(61).note("D2", 8, 44)
growl.bar(61).note("D2", 9.5, 48)
shape(growl, 61, [0, 100], [5, 70], [9.5, 8])
men.bar(61).at(3).phrase(chant.slice(0, 2), { softer: -16 })
shape(men, 61, [3, 80], [6, 127], [7, 110], [8, 40])
bell.bar(63).note("D4", 5, 48)

export default king
