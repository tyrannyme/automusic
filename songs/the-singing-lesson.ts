import { song, type Phrase } from "automusic"

// The Singing Lesson. A singer who only knows "ah" goes for the high note.
// It cracks. An ork shows how it's done.
// Render it with --end 30.6, when the last growl is over. The room is small: the joke needs its silences.
const piece = song("The Singing Lesson", { bpm: 400 / 3, bars: 17, room: 0.05, reverb: "live-room", master: 1 })

const singer = piece.part("Singer", "legato-vocal", { pan: -12 })
const ork = piece.part("Ork", "272-merry-orks/growls", { gain: 4, pan: 14, take: 3 }) // the third take has the four best growls
const tuba = piece.part("Tuba", "war-tuba/solo", { gain: -2.2 })
const accordion = piece.part("Accordion", "freepats-accordion", { gain: -4.4, pan: -30 })
const drums = piece.part("Drums", "daybreak", { gain: -4.2 })
const musicBox = piece.part("Music box", "sardin-music-box", { gain: -4.7, pan: 35 })
const xylophone = piece.part("Xylophone", "freepats-xylophone", { gain: -5.3, pan: 30 })
const soprano = piece.part("Soprano", "spectmorph-voices/soprano", { gain: 2.1, pan: 20 })

// These recordings speak a little after the key goes down, so their players start ahead, in beats.
const accordionist = -0.04, sopranist = -0.033

// The band: an oompah in B flat. Each chord has its bass note and the fifth below.
const Bb = { bass: "Bb2", low: "F2", chord: ["Bb3", "D4", "F4"] }
const Eb = { bass: "Eb2", low: "Bb2", chord: ["Bb3", "Eb4", "G4"] }
const F7 = { bass: "F2", low: "C2", chord: ["A3", "C4", "Eb4"] }
type Chord = typeof Bb

const [kick, snare, hat, tom, crash, click, cowbell] = ["C2", "D2", "F#2", "F2", "C#3", "E5", "G#3"]
const beat: Phrase = [
  [0, kick, 0.2, 114], [0.5, hat, 0.2, 51], [1, snare, 0.2, 83], [1.5, hat, 0.2, 51],
  [2, kick, 0.2, 108], [2.5, hat, 0.2, 51], [3, snare, 0.2, 83], [3.5, hat, 0.2, 57],
]
function oompah(bar: number, { bass, low, chord }: Chord, beats = 4) {
  tuba.bar(bar).note(bass, 0.7, 108)
  tuba.bar(bar).at(2).note(low, 0.7, 102)
  for (const pah of [1, 3]) if (pah < beats) accordion.bar(bar).at(pah + accordionist).chord(chord, 0.35, { velocity: 89 })
  drums.bar(bar).phrase(beat.filter(([at]) => at < beats))
}
// Notes one after the other, each `step` beats after the last.
const run = (pitches: string, step: number, length: number, velocity: number): Phrase =>
  pitches.split(" ").map((pitch, i) => [i * step, pitch, length, velocity])

piece.section(1, "The tune, very pleased with itself")
const pleased = (low: string, high: string): Phrase =>
  [0, 2].flatMap((at): Phrase => [[at, low, 0.34, 108], [at + 0.5, low, 0.34, 108], [at + 1, high, 0.34, 108]])
oompah(1, Bb)
oompah(2, Eb)
oompah(3, F7)
oompah(4, Bb)
singer.bar(1).phrase(pleased("D4", "F4"))
singer.bar(2).phrase(pleased("Eb4", "G4"))
singer.bar(3).phrase(run("C4 D4 Eb4 F4 G4 F4 Eb4 C4", 0.5, 0.34, 108))
singer.bar(4).phrase(run("F4 F4 D4 D4", 0.5, 0.28, 108))
singer.bar(4).at(2).note("Bb3", 0.8, 108)
ork.bar(4).at(3.1).note("D#3", 1.6, 102) // "oh"

piece.section(5, "First try at the high note")
oompah(5, Bb)
oompah(6, F7, 3)
singer.bar(5).phrase(run("Bb3 C4 D4 Eb4 F4 G4", 1, 0.8, 102))
singer.bar(6).at(2).note("A4", 1.5, 108) // so close...

piece.section(7, "It cracks")
const crack = singer.bar(6).at(3.7)
singer.bar(6).at(3.65).expression(127)
crack.expression(95) // all breath gone at once...
crack.phrase(run("G#4 G4 F4 E4 D4 C#4 B3 A3 F#3 Eb3 C3", 0.13, 0.15, 102)) // ...and down the stairs
tuba.bar(7).at(1.3).note("F1", 0.9, 126) // and lands
drums.bar(7).at(1.3).note(tom, 0.4, 114)
ork.bar(7).at(2.4).note("D3", 3.3, 122) // the ork shows how: "ah"
tuba.bar(8).phrase(run("F2 E2 D#2 D2", 0.5, 0.4, 102)) // everyone tiptoes away
singer.bar(8).expression(95)
singer.bar(8).at(1).expression(127) // breathing again
singer.bar(8).at(2.4).phrase(run("A3 A3", 0.5, 0.25, 108)) // "ah-ah." (I know)
drums.bar(8).at(3.5).note(snare, 0.2, 89)

piece.section(9, "Second try, faster")
oompah(9, Bb)
singer.bar(9).phrase(run("Bb3 C4 D4 Eb4 F4 G4 A4", 0.5, 0.42, 108))
singer.bar(9).at(3.5).phrase(run("A4 G#4 A4 G#4 A4 G#4 A4 G#4 A4 G#4 A4 G#4 A4", 0.25, 0.26, 114)) // a nervous wobble
tuba.bar(10).note("F2", 0.5, 102)
accordion.bar(10).at(accordionist).chord(["A3", "Eb4"], 2.7, { velocity: 76 })
for (let i = 0; i < 11; i++) drums.bar(10).at(i / 4).note(snare, 0.1, Math.round(127 * (0.15 + i * 0.045)))

piece.section(11, "The music box knows the answer")
musicBox.bar(11).phrase([[0.5, "Bb5", 1, 89], [1.5, "Bb5", 1, 121], [2, "Bb5", 1, 121]]) // plink. Plink plink!
ork.bar(11).at(2.9).note("G#2", 4.1, 102) // "ee?"
singer.bar(12).phrase([[0, "A3", 0.3, 108], [0.6, "Bb3", 1.1, 108]]) // "ah... aaah!" (oh, that one)
drums.bar(12).at(2).phrase([[0, click, 0.2, 95], [0.5, click, 0.2, 95], [1, click, 0.2, 95], [1.5, cowbell, 0.2, 95]]) // and off

piece.section(13, "All in")
oompah(13, Bb)
oompah(14, { ...Eb, low: "F2" })
singer.bar(13).phrase(run("Bb3 D4 F4 Bb3 D4 F4 G4 Eb4", 0.5, 0.3, 108))
singer.bar(14).phrase(run("Bb3 C4 D4 Eb4 F4 G4 G#4 A4", 0.5, 0.42, 114))
xylophone.bar(14).phrase(run("Bb4 C5 D5 Eb5 F5 G5 G#5 A5", 0.5, 0.3, 102))

piece.section(15, "THE NOTE")
singer.bar(15).chord(["Bb4", "F4", "D4"], 5.4, { velocity: 121 })
soprano.bar(15).at(sopranist).note("Bb5", 5.4, 76)
drums.bar(15).note(crash, 2, 118)
for (let i = 0; i < 6; i++) {
  tuba.bar(15).at(i).note(i % 2 ? "F2" : "Bb2", 0.6, 121)
  accordion.bar(15).at(i + 0.5 + accordionist).chord(Bb.chord, 0.3, { velocity: 102 })
  drums.bar(15).at(i).phrase([[0, kick, 0.2, 114], [0.5, snare, 0.2, 76]])
}
const sparkle = ["Bb5", "D6", "F6", "D6"]
for (let i = 0; i < 22; i++) musicBox.bar(15).at(i / 4).note(sparkle[i % 4], 0.3, 76)

piece.section(16, "Out of breath")
singer.bar(16).at(1.55).phrase(run("A4 G4 F4 Eb4 D4 C4 Bb3", 0.1, 0.12, 108))
for (const [at, { bass, chord }] of [[2.5, F7], [3, Bb]] as [number, Chord][]) {
  tuba.bar(16).at(at).note(bass, 0.35, 127)
  accordion.bar(16).at(at + accordionist).chord(chord, 0.3, { velocity: 114 })
  drums.bar(16).at(at).note(kick, 0.2, 127)
}
drums.bar(16).at(3).note(crash, 1, 102)
ork.bar(16).at(3.1).note("F#3", 2.6, 113) // the ork has the last word. Bar 17 lets it ring.

export default piece
