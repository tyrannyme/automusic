import { song, type Phrase, type Pitch } from "automusic"

// A viola, a guitar and a vibraphone. The viola asks, the vibraphone remembers.
const piece = song("Last One on the Shelf", { bpm: 102, bars: 60, meter: [3, 4], seed: 12, room: 0.16, reverb: "live-room", master: -3.88 })
const viola = piece.part("Viola", "solo-viola", { pan: -18 })
const vibes = piece.part("Vibraphone", "vibraphone", { pan: 30, gain: 3 })
const guitar = piece.part("Guitar", "acoustic-guitar", { pan: 6, gain: -3.5 })

// Each pair is a bar and its tempo: lean into the climb, wait at the top.
const pace = [
  [3, 98], [5, 102], [7, 106], [8, 98], [9, 90], [10, 86],
  [11, 94], [15, 82], [16, 70], [17, 64],
  [18, 86], [20, 94], [22, 102], [23, 90], [24, 82], [25, 88], [26, 76], [27, 58],
  [29, 92], [31, 96], [35, 102], [36, 94], [37, 86], [38, 80],
  [39, 90], [43, 76], [44, 62], [45, 64],
  [46, 92], [50, 100], [52, 104], [53, 92], [54, 86], [55, 78], [56, 84], [57, 72], [58, 56], [59, 54],
]
for (const [bar, bpm] of pace) piece.tempo(bar, bpm)

// Guitar: a low string for the bar, two soft plucks above it.
function waltz(bar: number, low: Pitch, hand: Pitch[], velocity = 52) {
  const at = guitar.bar(bar)
  at.note(low, 3, velocity + 10)
  at.at(1).chord(hand, 0.94, { velocity, roll: 0.05, humanize: { ms: 12, velocity: 3 } })
  at.at(2).chord(hand, 0.94, { velocity: velocity - 8, roll: 0.04, humanize: { ms: 12, velocity: 3 } })
}

// The tune begins one beat early with a reach upward: a sixth, a sixth, then an octave.
const reach: Phrase = [[-1, "A3", 1, 54], [0, "F4", 1.5, 64], [1.5, "E4", 0.5, 58], [2, "D4", 0.95, 58], [3, "A3", 1.7, 50]]
const again: Phrase = [[-1, "Bb3", 1, 56], [0, "G4", 1.5, 67], [1.5, "F4", 0.5, 61], [2, "E4", 0.95, 60], [3, "C#4", 1.7, 52]]
const climb: Phrase = [
  [-1, "A3", 1, 58], [0, "A4", 1.5, 72], [1.5, "G4", 0.5, 66], [2, "F4", 1, 65],
  [3, "Bb4", 1.5, 74], [4.5, "A4", 0.5, 68], [5, "G4", 0.95, 65],
  [6, "F4", 1, 64], [7, "E4", 1, 58], [8, "C#4", 1, 52], [9, "D4", 1.8, 50],
]
// The answer: the end of the reach, small and high, twice as fast.
const echo: Phrase = [[1, "F5", 0.5, 50], [1.5, "E5", 0.5, 44], [2, "D5", 1.6, 40]]
const echoAgain: Phrase = [[1, "G5", 0.5, 50], [1.5, "F5", 0.5, 44], [2, "E5", 1.6, 40]]

piece.section(1, "Lights out")
waltz(1, "D3", ["F3", "A3"])
waltz(2, "D3", ["F3", "A3"], 48)

piece.section(3, "Reaching")
waltz(3, "D3", ["F3", "A3"])
waltz(4, "C3", ["F3", "D4"])
waltz(5, "Bb2", ["D3", "G3"])
waltz(6, "A2", ["E3", "G3"])
waltz(7, "F2", ["A2", "C4"], 56)
waltz(8, "G2", ["Eb3", "Bb3"], 58)
guitar.bar(9).phrase([[0, "A2", 3, 60], [0, "D3", 1, 50], [1, "G3", 2, 48], [2, "E3", 1, 44]])
guitar.bar(10).phrase([[0, "D2", 3, 58], [1, "A2", 2, 46], [1.5, "F3", 1.5, 44]])
viola.bar(3).phrase(reach)
vibes.bar(4).phrase(echo)
viola.bar(5).phrase(again)
vibes.bar(6).phrase(echoAgain)
viola.bar(7).phrase(climb)

// Each room has a lamp. Major, then the third falls and it is minor.
// The guitar keeps two strings. The viola has the note that decides.
const rooms: [Pitch, Pitch][] = [["Bb2", "F3"], ["Bb2", "F3"], ["A2", "F3"], ["Ab2", "F3"], ["G2", "E3"]]
const firstLamp: Phrase = [[-1, "F3", 1, 48], [0, "D4", 1.5, 62], [1.5, "C4", 0.5, 54], [2, "Bb3", 0.95, 52], [3, "Db4", 1.7, 58]]
const nextLamp: Phrase = [[-1, "F3", 1, 46], [0, "C4", 1.5, 58], [1.5, "Bb3", 0.5, 50], [2, "A3", 0.95, 48], [3, "Ab3", 1.7, 52]]
const lastLamp: Phrase = [[-1, "F3", 1, 44], [0, "Bb3", 1.5, 54], [1.5, "A3", 0.5, 46], [2, "G3", 1, 44], [3, "E3", 2.4, 42]]
const glint: Phrase = [[1, "F5", 0.5, 46], [1.5, "Eb5", 0.5, 42], [2, "Db5", 0.95, 40]]
const nextGlint: Phrase = [[1, "C5", 0.5, 44], [1.5, "Bb4", 0.5, 40], [2, "Ab4", 0.95, 38]]

piece.section(11, "Lamp by lamp")
rooms.forEach(([low, high], i) => guitar.bar(11 + i).phrase([[0, low, 3, 58], [1, high, 2, 46]]))
viola.bar(11).phrase(firstLamp)
vibes.bar(12).phrase(glint)
viola.bar(13).phrase(nextLamp)
vibes.bar(14).phrase(nextGlint)
viola.bar(15).phrase(lastLamp)
guitar.bar(16).chord(["A2", "G3", "C#4"], 3, { velocity: 44, roll: 0.12 })

// Two beats of nothing. Then the vibraphone asks, and the viola remembers.
piece.section(18, "Somebody stayed")
guitar.bar(18).phrase([[0, "Bb2", 3, 50], [1, "F3", 2, 40]])
guitar.bar(19).phrase([[0, "Bb2", 3, 48], [1, "F3", 2, 40]])
waltz(20, "C3", ["G3", "Bb3"], 46)
waltz(21, "C3", ["E3", "G3"], 48)
waltz(22, "A2", ["F3", "C4"], 56)
waltz(23, "Bb2", ["F3", "D4"], 52)
guitar.bar(24).phrase([[0, "C3", 3, 60], [1, "F3", 1, 48], [2, "E3", 1, 46], [2, "Bb3", 1, 46]])
guitar.bar(25).phrase([[0, "F2", 3, 58], [1, "C3", 2, 46], [1.5, "A3", 1.5, 44]])
guitar.bar(26).chord(["F2", "C3", "A3"], 8, { velocity: 42, roll: 0.1 })
vibes.bar(18).phrase(reach, { transpose: 12, softer: 14 })
viola.bar(19).phrase([[1, "F4", 0.5, 52], [1.5, "E4", 0.5, 48], [2, "D4", 0.8, 46]])
vibes.bar(20).phrase(again, { transpose: 12, softer: 14, change: { 5: { pitch: "C5" } } })
viola.bar(21).phrase([[1, "G4", 0.5, 56], [1.5, "E4", 0.5, 52]])
// This time it gets there, and the key has turned to F.
viola.bar(22).phrase([
  [-1, "A3", 1, 60], [0, "A4", 1.5, 72], [1.5, "G4", 0.5, 67], [2, "F4", 1, 66],
  [3, "D5", 1.5, 72], [4.5, "C5", 0.5, 65], [5, "Bb4", 0.95, 63],
  [6, "A4", 1, 64], [7, "G4", 1, 58], [8, "E4", 1, 52], [9, "F4", 2.6, 50],
])
vibes.bar(22).phrase([[0, "C6", 2.9, 42], [3, "D6", 2.9, 40], [6, "C6", 2.9, 38], [9, "A5", 2.9, 36]])
// The vibraphone reaches once more, and stops one note short.
const unfinished: Phrase = [[-1, "C5", 1, 40], [0, "A5", 1.5, 46], [1.5, "G5", 4, 38]]
vibes.bar(27).phrase(unfinished)
guitar.bar(28).phrase([[1, "A2", 1, 42], [2, "C3", 1, 46]])

// Nobody finishes it. The guitar hums the tune to itself, and the viola answers from below.
piece.section(29, "The guitar hums")
waltz(29, "D3", ["F3", "A3"], 48)
guitar.bar(30).phrase([[0, "D3", 3, 56], [1, "F3", 0.95, 46]])
guitar.bar(31).phrase(reach, { softer: -8 })
waltz(31, "D3", ["A3"], 42)
guitar.bar(32).note("C3", 3, 54)
viola.bar(32).phrase([[1, "F3", 0.5, 54], [1.5, "E3", 0.5, 50], [2, "C3", 0.9, 48]])
guitar.bar(33).phrase(again, { softer: -9 })
waltz(33, "Bb2", ["Bb3"], 42)
guitar.bar(34).note("A2", 3, 54)
viola.bar(34).phrase([[1, "G3", 0.5, 56], [1.5, "F3", 0.5, 52], [2, "E3", 0.9, 50]])
guitar.bar(35).phrase(climb, { softer: -3 })
waltz(35, "F2", ["F3"], 42)
waltz(36, "G2", ["Eb3"], 43)
guitar.bar(37).phrase([[0, "A2", 3, 58], [1, "E3", 2, 42]])
guitar.bar(38).phrase([[0, "D2", 3, 56], [1, "A2", 2, 44]])
viola.bar(35).phrase([[0, "C4", 2.95, 44], [3, "Bb3", 2.95, 48], [6, "A3", 2, 40], [8, "G3", 1, 37], [9, "F3", 1.8, 38]])

// The same rooms, a floor further down. The vibraphone glints from higher up.
piece.section(39, "Down the stairs")
rooms.forEach(([low, high], i) => guitar.bar(39 + i).phrase([[0, low, 3, 60], [1, high, 2, 48]], { transpose: -3 }))
viola.bar(39).phrase(firstLamp, { transpose: -3 })
vibes.bar(40).phrase(glint, { transpose: 9 })
viola.bar(41).phrase(nextLamp, { transpose: -3 })
vibes.bar(42).phrase(nextGlint, { transpose: 9 })
viola.bar(43).phrase(lastLamp, { transpose: -3, change: { 5: { pitch: "Eb3" } } })
guitar.bar(44).chord(["Eb2", "Bb2", "G3"], 3, { velocity: 46, roll: 0.12 })

// The lowest string, and everybody plays the tune. Now the guitar has the answers.
piece.section(46, "Everyone on the shelf")
waltz(46, "D2", ["F3", "A3"], 54)
guitar.bar(47).note("C3", 3, 62)
guitar.bar(47).phrase(echo, { transpose: -12, softer: -14 })
waltz(48, "Bb2", ["D3", "G3"], 56)
guitar.bar(49).note("C3", 3, 62)
guitar.bar(49).phrase(echoAgain, { transpose: -12, softer: -14, change: { 3: { length: 0.95 } } })
waltz(50, "A2", ["F3", "C4"], 50)
waltz(51, "C3", ["E3", "Bb3"], 50)
waltz(52, "D3", ["G3", "Bb3"], 52)
waltz(53, "Bb2", ["F3", "D4"], 54)
waltz(54, "C3", ["F3", "A3"], 54)
guitar.bar(55).phrase([[0, "C3", 3, 60], [1, "F3", 1, 48], [2, "E3", 1, 46], [2, "Bb3", 1, 46]])
guitar.bar(56).phrase([[0, "F2", 3, 58], [1, "C3", 2, 46], [1.5, "A3", 1.5, 44]])
viola.bar(46).phrase(reach, { softer: 5 })
vibes.bar(46).phrase(reach, { transpose: 12, softer: 18 })
viola.bar(48).phrase(again, { softer: 5, change: { 5: { pitch: "C4" } } })
vibes.bar(48).phrase(again, { transpose: 12, softer: 18, change: { 5: { pitch: "C5" } } })
viola.bar(50).phrase([
  [-1, "A3", 1, 58], [0, "A4", 1.5, 68], [1.5, "G4", 0.5, 63], [2, "F4", 1, 62],
  [3, "Bb4", 1.5, 70], [4.5, "A4", 0.5, 65], [5, "G4", 1, 65],
  [6, "D5", 1.5, 73], [7.5, "C5", 0.5, 68], [8, "Bb4", 1, 70],
  [9, "F5", 1.5, 84], [10.5, "E5", 0.5, 74], [11, "D5", 0.95, 66],
  [12, "C5", 1, 64], [13, "A4", 1, 64], [14, "F4", 0.95, 58],
  [15, "A4", 1, 62], [16, "G4", 1, 56], [17, "E4", 1, 50], [18, "F4", 2.6, 50],
])
// A sixth above the climb is the first phrase of the song. It was hiding there all along.
vibes.bar(50).phrase([
  [0, "F5", 1.5, 46], [1.5, "E5", 0.5, 40], [2, "D5", 1, 40],
  [3, "G5", 1.5, 47], [4.5, "F5", 0.5, 42], [5, "E5", 1, 41],
  [6, "Bb5", 1.5, 49], [7.5, "A5", 0.5, 43], [8, "G5", 1, 43],
  [9, "D6", 1.5, 50], [10.5, "C6", 0.5, 45], [11, "Bb5", 0.95, 42],
  [12, "C6", 2.9, 44], [15, "G5", 2.9, 40], [18, "A5", 2.9, 36],
])

// The same question. This time the viola has the last note.
piece.section(57, "Goodnight")
guitar.bar(57).chord(["F2", "C3", "A3"], 6.9, { velocity: 42, roll: 0.1 })
vibes.bar(58).phrase(unfinished, { change: { 3: { length: 2.5 } } })
viola.bar(59).at(1).note("F4", 5, 46)
guitar.bar(59).at(1).chord(["F2", "C3", "A3"], 5, { velocity: 46, roll: 0.12 })

// Viola bow: each row is a bar, an offset and a strength. Long notes fade before they stop.
const bow = [
  [1, 0, 127], [15, 0, 127], [16, 2.4, 50], [18, 0, 127], [25, 0.5, 127], [25, 2.6, 45],
  [32, 0, 127], [43, 0, 127], [44, 2.4, 50], [45, 2, 127], [56, 0.5, 127], [56, 2.6, 45],
  [59, 0, 120], [59, 2, 120], [60, 3, 10],
]
for (const [bar, offset, strength] of bow) viola.bar(bar).at(offset).expression(strength)
export default piece
