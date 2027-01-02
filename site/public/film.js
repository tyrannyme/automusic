// The lights: Automusic's own film of First Atmosphere on the front, the parts that play in it on the back.
import { turn, PITCH, HALF, REACH, phone } from "./hold.js";
import { PARTS, SIGNS, SECONDS, LIGHT } from "./song.js";

export const START = 4.5; // the moment the still pictures show
export const HW = 1.14,
  HH = (HW * 9) / 16,
  HD = 0.03;
const s = Math.sin(PITCH),
  c = Math.cos(PITCH),
  view = (v) => [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]];
// Lays part of the page on a panel in the room: `box` is the square around it, `slab` the panel.
export function lay(box, slab, q, at) {
  const unit = box.clientWidth / 2 / REACH;
  box.style.perspective = (REACH / HALF) * unit + "px";
  box.style.setProperty("--w", 2 * HW * unit + "px");
  box.style.setProperty("--t", 2 * HD * unit + "px");
  const x = view(turn(q, [1, 0, 0])),
    y = view(turn(q, [0, 1, 0])),
    z = view(turn(q, [0, 0, 1])),
    p = view(at);
  slab.style.transform = `translate(-50%,-50%) matrix3d(${[x[0], -x[1], x[2], 0, -y[0], y[1], -y[2], 0, z[0], -z[1], z[2], 0, p[0] * unit, -p[1] * unit, p[2] * unit, 1].map((v) => v.toFixed(5))})`;
}
// Where a panel's middle is when it stands on the floor
export const stand = (q, floor, high = HH) => {
  const [x, y, z] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ].map((v) => Math.abs(turn(q, v)[1]));
  return [0, floor + x * HW + y * high + z * HD + 0.004, 0];
};

// A film as one piece. Some servers can't send a part of a file, and without that a browser can't scrub, or play at all.
export async function movie(src, signal) {
  const r = await fetch(src, { signal });
  if (!r.ok) throw Error(src);
  const url = URL.createObjectURL(await r.blob());
  const clip = Object.assign(document.createElement("video"), {
    muted: true,
    loop: true,
    playsInline: true,
    preload: "auto",
    src: url,
  });
  signal?.addEventListener("abort", () => {
    clip.pause();
    clip.removeAttribute("src");
    URL.revokeObjectURL(url);
  });
  await new Promise((ok, no) => {
    clip.oncanplay = ok;
    clip.onerror = no;
    clip.load();
  });
  return clip;
}

const spans = PARTS.map(({ notes }) =>
  Array.from({ length: notes.length / 3 }, (_, i) => notes.slice(i * 3, i * 3 + 3)),
);
const heights = spans.map((list) => {
  const all = list.map((n) => n[1]),
    low = Math.min(...all),
    high = Math.max(...all);
  return (p) => (high - low < 1 ? 0.5 : (p - low) / (high - low));
});
const lane = (i) =>
  `<svg viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true">${spans[i]
    .map(
      ([at, p, long]) =>
        `<rect x="${(at * 10).toFixed(1)}" y="${(20 - heights[i](p) * 18).toFixed(1)}" width="${Math.max(1.5, long * 10 - 1.2).toFixed(1)}" height="2"/>`,
    )
    .join("")}</svg>`;
const back =
  `<header><span>Open World</span><span>Pick a part to hear it alone</span></header><div class="parts">` +
  PARTS.map(
    (p, i) =>
      `<button type="button" data-part="${i}" aria-pressed="false" class="part-${i}"><svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="${SIGNS[p.icon]}"/></svg><span>${p.name}</span><span class="lane">${lane(i)}</span></button>`,
  ).join("") +
  `<div class="needle"><i></i></div></div>`;

// The same again, drawn: this is what the floor shows back when the panel is turned over.
function drawn(g, t, alone) {
  g.fillStyle = "#121216";
  g.fillRect(0, 0, 640, 360);
  PARTS.forEach((p, i) => {
    const y = 50 + i * 33;
    g.globalAlpha = alone === null || alone === i ? 1 : 0.3;
    g.fillStyle = "#c9c9cf";
    g.font = '600 15px "Instrument Sans"';
    g.fillText(p.name, 62, y + 5);
    g.fillStyle = p.color;
    for (const [at, pitch, long] of spans[i]) {
      const on = at <= t && t < at + long;
      g.globalAlpha = (alone === null || alone === i ? 1 : 0.25) * (on ? 1 : 0.5);
      g.fillRect(200 + at * 17, y + 9 - heights[i](pitch) * 20, long * 17 - 2, 3);
    }
  });
  g.globalAlpha = 1;
  g.fillStyle = "#fff";
  g.fillRect(200 + t * 17, 30, 1.5, 300);
}

export function film(box, poster) {
  box.innerHTML = `<div class="slab"><div class="face back">${back}</div></div>`;
  const slab = box.querySelector(".slab"),
    rear = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }),
    g = rear.getContext("2d");
  const buttons = [...box.querySelectorAll("[data-part]")],
    bars = buttons.map((b) => [...b.querySelectorAll("rect")]),
    needle = box.querySelector(".needle i");
  let time = START,
    clip = null,
    face = null,
    drawnAt = -1,
    alone = null;
  const api = {
    rear,
    buttons,
    // a phone, or somebody saving data, gets the smaller film
    load: async (signal) => {
      const small = phone.matches || navigator.connection?.saveData;
      clip = await movie(`/art/v1/lights${small ? "-small" : ""}.mp4`, signal);
      clip.currentTime = time;
      await new Promise((ok) => (clip.seeking ? (clip.onseeked = ok) : ok()));
      face?.replaceChildren(clip);
      return clip;
    },
    get front() {
      return clip ?? poster;
    },
    get clip() {
      return clip;
    },
    // the parts are buttons of the page: lay them on the panel's back
    draw(q, at) {
      lay(box, slab, q, at);
    },
    // without the live room, the film itself is laid on the panel too
    flat() {
      face = document.createElement("div");
      face.className = "face front";
      if (clip) face.append(clip);
      slab.append(face);
    },
    bar: 0,
    // the light it gives off at this moment
    get light() {
      const n = LIGHT.length / 3,
        at = time * 4,
        i = Math.floor(at);
      return [0, 1, 2].map((c) => {
        const a = LIGHT[(i % n) * 3 + c],
          b = LIGHT[((i + 1) % n) * 3 + c];
        return (a + (b - a) * (at - i)) / 1000;
      });
    },
    solo(i) {
      alone = i;
      drawnAt = -1;
      buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      box.classList.toggle("alone", i !== null);
      api.at(time);
    },
    at(t, seen = true) {
      time = ((t % SECONDS) + SECONDS) % SECONDS;
      if (!seen || Math.abs(time - drawnAt) < 0.03) return;
      drawnAt = time;
      needle.style.left = (time / SECONDS) * 100 + "%";
      spans.forEach((list, i) =>
        list.forEach(([at, , long], k) => {
          const on = at <= time && time < at + long;
          if (bars[i][k].on !== on) {
            bars[i][k].on = on;
            bars[i][k].classList.toggle("on", on);
          }
        }),
      );
      drawn(g, time, alone);
    },
    get time() {
      return time;
    },
  };
  api.at(START);
  return api;
}
