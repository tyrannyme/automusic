// Loaded as an in-memory module. The host appends the current instrument names.
declare const instruments: string[];
export type Pitch = string | number;
export type Phrase = readonly (readonly [number, Pitch, number, number?, string?])[];
type Variation = {
  transpose?: number;
  softer?: number;
  roll?: number;
  velocity?: number;
  humanize?: { ms?: number; velocity?: number };
  change?: Record<
    number,
    { pitch?: Pitch; length?: number; velocity?: number; offset?: number; skip?: boolean }
  >;
};
type Settings = {
  bars: number;
  length?: number;
  bpm: number;
  seed?: number;
  meter?: [number, number];
  room?: number;
  reverb?: string;
  mix?: string;
  master?: number;
};
type Track = {
  gain?: number;
  pan?: number;
  cc?: number[][];
  ride?: number[][];
  [key: string]: unknown;
};
type Position = { line: number; bar: number; offset: number; row: number; calls?: number[] };

// The line that writes the note, and the lines that led there when it's inside a function.
function lines() {
  return [...(new Error().stack ?? "").matchAll(/main\.ts:(\d+)/g)].map((m) => Number(m[1]));
}
function wrong(message: string): never {
  throw new Error(message);
}
function nearest(word: string, names: string[]) {
  const letters = word.toLowerCase().slice(0, 64);
  let best = Infinity,
    found = "";
  for (const name of names) {
    let prev = Array.from({ length: name.length + 1 }, (_, i) => i);
    for (const ch of letters) {
      const row = [prev[0] + 1];
      for (let i = 0; i < name.length; i++)
        row.push(
          Math.min(row[i] + 1, prev[i + 1] + 1, prev[i] + Number(ch !== name[i].toLowerCase())),
        );
      prev = row;
    }
    if (prev[name.length] < best) {
      best = prev[name.length];
      found = name;
    }
  }
  return found;
}
function nameOf(n: number) {
  return "C C# D D# E F F# G G# A A# B".split(" ")[n % 12] + (Math.floor(n / 12) - 1);
}
export function pitch(value: Pitch): number {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 127)
    return value;
  const m = /^([A-Ga-g])([b#]?)(-?\d)$/.exec(String(value));
  if (m) {
    const n =
      (Number(m[3]) + 1) * 12 +
      "C D EF G A B".indexOf(m[1].toUpperCase()) +
      (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    if (n >= 0 && n <= 127) return n;
  }
  const names = Array.from({ length: 128 }, (_, n) => nameOf(n));
  wrong("Unknown pitch " + value + ". Try " + nearest(String(value), names) + ".");
}
function round(n: number) {
  return n % 2 === 0.5 ? Math.floor(n) : Math.round(n);
}
function random(key: string) {
  let state = 1;
  for (const c of key) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
}
export function song(title: string, settings: Settings) {
  const { bars, bpm, seed = 0, meter = [4, 4], ...mix } = settings;
  if (!Number.isInteger(bars) || bars < 1) wrong("Choose a whole number of bars starting at 1.");
  if (!(bpm > 0)) wrong("Set bpm to a positive tempo, such as 90.");
  const beats = (meter[0] * 4) / meter[1];
  const width = (n: number) => {
    if (!Number.isInteger(n) && n >= 1 && n < bars + 1)
      wrong("Bar " + n + " is not a whole bar. Try " + Math.floor(n) + ". Inside a bar, place notes with .at().");
    if (!Number.isInteger(n) || n < 1 || n > bars)
      wrong(
        "Bar " +
          n +
          " is outside 1–" +
          bars +
          ". Try bar " +
          Math.max(1, Math.min(bars, Math.round(n) || 1)) +
          ".",
      );
    return (n - 1) * beats;
  };
  const sections: [number, string][] = [];
  const tempo = [[0, round(60000000 / bpm)]];
  const tracks: (() => { part: Track; positions: Position[] })[] = [];
  const score = {
    format: 1,
    title,
    length: beats * bars,
    meter: [[0, ...meter]],
    tempo,
    sections,
    ...mix,
  };
  return {
    section(bar: number, name: string) {
      sections.push([width(bar), name]);
    },
    tempo(bar: number, speed: number) {
      const beat = width(bar);
      const row = tempo.find((r) => r[0] === beat);
      if (row) row[1] = round(60000000 / speed);
      else tempo.push([beat, round(60000000 / speed)]);
      tempo.sort((a, b) => a[0] - b[0]);
    },
    part(name: string, instrument: string, options: Track = {}) {
      if (!instruments.includes(instrument))
        wrong(
          "Unknown instrument " +
            instrument +
            ". Run list " +
            instrument +
            " to find one, or try " +
            nearest(String(instrument), instruments) +
            ".",
        );
      const events: { note: (string | number)[]; pos: Position }[] = [];
      const cc = options.cc?.slice() ?? [],
        ride = options.ride?.slice() ?? [];
      tracks.push(() => {
        events.sort((a, b) => Number(a.note[0]) - Number(b.note[0]));
        cc.sort((a, b) => a[0] - b[0]);
        ride.sort((a, b) => a[0] - b[0]);
        return {
          part: { ...options, name, instrument, cc, ride, notes: events.map((e) => e.note) },
          positions: events.map((e) => e.pos),
        };
      });
      function place(start: number) {
        function play(rows: Phrase, v: Variation, phrase: boolean) {
          const [at = 0, ...calls] = lines();
          const rand = random([seed, name, start].join("/"));
          const human = v.humanize;
          for (const key of Object.keys(v.change ?? {})) {
            if (!Number.isInteger(+key) || +key < 1 || +key > rows.length)
              wrong("Choose a phrase row from 1 to " + rows.length + ".");
          }
          rows.forEach(([offset, key, length, velocity = 64, technique], i) => {
            const patch = v.change?.[i + 1];
            const onset = start + (patch?.offset ?? offset);
            const roll = i * (v.roll ?? 0);
            const duration = (patch?.length ?? length) - roll;
            const us = tempo.reduce((t, r) => (r[0] <= onset ? r[1] : t), tempo[0][1]);
            const jitter = (rand() * (human?.ms ?? 0) * 1000) / us;
            const loudness =
              (patch?.velocity ?? v.velocity ?? velocity) -
              (v.softer ?? 0) +
              rand() * (human?.velocity ?? 0);
            if (patch?.skip) return;
            const t = onset + roll;
            if (!(duration > 0 && t >= 0 && t + duration <= score.length + 0.0001))
              wrong("Note outside the song or too short. Check length and roll at beat " + t + ".");
            const beat = jitter ? Math.max(0, Math.min(score.length - duration, t + jitter)) : t;
            const midi = pitch(patch?.pitch ?? pitch(key) + (v.transpose ?? 0));
            const note: (string | number)[] = [
              beat,
              midi,
              duration,
              Math.max(1, Math.min(127, round(loudness))),
            ];
            if (technique) note.push(technique);
            events.push({
              note,
              pos: {
                line: at,
                bar: 1 + Math.floor(t / beats),
                offset: t % beats,
                row: phrase ? i + 1 : 0,
                ...(calls.length ? { calls } : {}),
              },
            });
          });
        }
        return {
          at(offset: number) {
            return place(start + offset);
          },
          note(key: Pitch, length: number, velocity = 64, technique?: string) {
            play([[0, key, length, velocity, technique]], {}, false);
          },
          chord(keys: Pitch[], length: number, v: Variation = {}) {
            play(
              keys.map((k) => [0, k, length]),
              v,
              false,
            );
          },
          phrase(rows: Phrase, v: Variation = {}) {
            play(rows, v, true);
          },
          pedal(down: boolean) {
            cc.push([start, 64, down ? 127 : 0]);
          },
          expression(value: number) {
            cc.push([start, 11, value]);
          },
          cc(controller: number, value: number) {
            cc.push([start, controller, value]);
          },
        };
      }
      return {
        bar: (n: number) => place(width(n)),
        beat: place,
        ride: (seconds: number, db: number) => ride.push([seconds, db]),
      };
    },
    toJSON() {
      sections.sort((a, b) => a[0] - b[0]);
      const result = tracks.map((make) => make());
      return {
        score: { ...score, parts: result.map((r) => r.part) },
        origins: result.map((r) => r.positions),
      };
    },
  };
}

// Keep the original event order, irregular meter and exact tempo map when
// converting a performance. Each note still has its own editable source line.
type Timing = { meter: number[][] };
type Snapshot = Timing & { parts: (Track & { notes: Phrase })[] };
export function performance(settings: Timing) {
  const parts: Track[] = [];
  const origins: Position[][] = [];
  return {
    part(options: Track) {
      const notes: (number | string)[][] = [];
      const positions: Position[] = [];
      parts.push({ ...options, notes });
      origins.push(positions);
      return (beat: number, key: Pitch, length: number, velocity: number, technique?: string) => {
        const note: (number | string)[] = [beat, pitch(key), length, velocity];
        if (technique) note.push(technique);
        notes.push(note);
        let bar = 1,
          start = 0,
          width = 4;
        for (const [t, n, d] of settings.meter) {
          if (t > beat) break;
          bar += Math.ceil((t - start) / width);
          start = t;
          width = (4 * n) / d;
        }
        positions.push({
          line: lines()[0] ?? 0,
          bar: bar + Math.floor((beat - start) / width),
          offset: (beat - start) % width,
          row: 0,
        });
      };
    },
    toJSON() {
      return { score: { ...settings, parts }, origins };
    },
  };
}

export function rewrite({ parts, ...settings }: Snapshot) {
  const result = [
    'import { performance } from "automusic"',
    "const piece = performance(" + JSON.stringify(settings, null, 2) + ")",
  ];
  parts.forEach(({ notes, ...options }, index) => {
    const fn = "part" + (index + 1);
    result.push("", "const " + fn + " = piece.part(" + JSON.stringify(options) + ")");
    for (const [beat, key, ...tail] of notes) {
      result.push(
        fn + "(" + JSON.stringify([beat, nameOf(pitch(key)), ...tail]).slice(1, -1) + ")",
      );
    }
  });
  result.push("", "export default piece", "");
  return { source: result.join("\n") };
}
