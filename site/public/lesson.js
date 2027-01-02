// The Singing Lesson: one more song to play. Its picture is its own notes, and its sound is fetched when somebody presses play.
import { calm } from "./hold.js";
import { out, speaker, volume } from "./volume.js";

export const LONG = 30.60;
// For each part, in the order of the list on the page: start and length in milliseconds, with the key between them
const NOTES = [
  [0,62,153,225,62,153,450,65,153,900,62,153,1125,62,153,1350,65,153,1800,63,153,2025,63,153,2250,67,153,2700,63,153,2925,63,153,3150,67,153,3600,60,153,3825,62,153,4050,63,153,4275,65,153,4500,67,153,4725,65,153,4950,63,153,5175,60,153,5400,65,126,5625,65,126,5850,62,126,6075,62,126,6300,58,360,7200,58,360,7650,60,360,8100,62,360,8550,63,360,9000,65,360,9450,67,360,9900,69,675,10665,68,68,10724,67,68,10782,65,68,10840,64,68,10899,62,68,10958,61,68,11016,59,68,11074,57,68,11133,54,68,11192,51,68,11250,48,68,13680,57,112,13905,57,112,14400,58,189,14625,60,189,14850,62,189,15075,63,189,15300,65,189,15525,67,189,15750,69,189,15975,69,117,16088,68,117,16200,69,117,16312,68,117,16425,69,117,16538,68,117,16650,69,117,16762,68,117,16875,69,117,16988,68,117,17100,69,117,17213,68,117,17325,69,117,19800,57,135,20070,58,495,21600,58,135,21825,62,135,22050,65,135,22275,58,135,22500,62,135,22725,65,135,22950,67,135,23175,63,135,23400,58,189,23625,60,189,23850,62,189,24075,63,189,24300,65,189,24525,67,189,24750,68,189,24975,69,189,25200,62,2430,25200,65,2430,25200,70,2430,27697,69,54,27742,67,54,27788,65,54,27832,63,54,27878,62,54,27922,60,54,27968,58,54],
  [6795,51,360,11880,50,450,19305,44,450,28395,54,360],
  [0,46,315,900,41,315,1800,39,315,2700,46,315,3600,41,315,4500,36,315,5400,46,315,6300,41,315,7200,46,315,8100,41,315,9000,41,315,9900,36,315,11385,29,405,12600,41,180,12825,40,180,13050,39,180,13275,38,180,14400,46,315,15300,41,315,16200,41,225,21600,46,315,22500,41,315,23400,39,315,24300,41,315,25200,46,270,25650,41,270,26100,46,270,26550,41,270,27000,46,270,27450,41,270,28125,41,158,28350,46,158],
  [450,58,158,450,62,158,450,65,158,1350,58,158,1350,62,158,1350,65,158,2250,58,158,2250,63,158,2250,67,158,3150,58,158,3150,63,158,3150,67,158,4050,57,158,4050,60,158,4050,63,158,4950,57,158,4950,60,158,4950,63,158,5850,58,158,5850,62,158,5850,65,158,6750,58,158,6750,62,158,6750,65,158,7650,58,158,7650,62,158,7650,65,158,8550,58,158,8550,62,158,8550,65,158,9450,57,158,9450,60,158,9450,63,158,14850,58,158,14850,62,158,14850,65,158,15750,58,158,15750,62,158,15750,65,158,16200,57,1215,16200,63,1215,22050,58,158,22050,62,158,22050,65,158,22950,58,158,22950,62,158,22950,65,158,23850,58,158,23850,63,158,23850,67,158,24750,58,158,24750,63,158,24750,67,158,25425,58,135,25425,62,135,25425,65,135,25875,58,135,25875,62,135,25875,65,135,26325,58,135,26325,62,135,26325,65,135,26775,58,135,26775,62,135,26775,65,135,27225,58,135,27225,62,135,27225,65,135,27675,58,135,27675,62,135,27675,65,135,28125,57,135,28125,60,135,28125,63,135,28350,58,135,28350,62,135,28350,65,135],
  [0,36,90,225,42,90,450,38,90,675,42,90,900,36,90,1125,42,90,1350,38,90,1575,42,90,1800,36,90,2025,42,90,2250,38,90,2475,42,90,2700,36,90,2925,42,90,3150,38,90,3375,42,90,3600,36,90,3825,42,90,4050,38,90,4275,42,90,4500,36,90,4725,42,90,4950,38,90,5175,42,90,5400,36,90,5625,42,90,5850,38,90,6075,42,90,6300,36,90,6525,42,90,6750,38,90,6975,42,90,7200,36,90,7425,42,90,7650,38,90,7875,42,90,8100,36,90,8325,42,90,8550,38,90,8775,42,90,9000,36,90,9225,42,90,9450,38,90,9675,42,90,9900,36,90,10125,42,90,11385,41,180,14175,38,90,14400,36,90,14625,42,90,14850,38,90,15075,42,90,15300,36,90,15525,42,90,15750,38,90,15975,42,90,16200,38,45,16312,38,45,16425,38,45,16538,38,45,16650,38,45,16762,38,45,16875,38,45,16988,38,45,17100,38,45,17213,38,45,17325,38,45,20700,76,90,20925,76,90,21150,76,90,21375,56,90,21600,36,90,21825,42,90,22050,38,90,22275,42,90,22500,36,90,22725,42,90,22950,38,90,23175,42,90,23400,36,90,23625,42,90,23850,38,90,24075,42,90,24300,36,90,24525,42,90,24750,38,90,24975,42,90,25200,36,90,25200,49,900,25425,38,90,25650,36,90,25875,38,90,26100,36,90,26325,38,90,26550,36,90,26775,38,90,27000,36,90,27225,38,90,27450,36,90,27675,38,90,28125,36,90,28350,36,90,28350,49,450],
  [18225,82,450,18675,82,450,18900,82,450,25200,82,135,25312,86,135,25425,89,135,25538,86,135,25650,82,135,25762,86,135,25875,89,135,25988,86,135,26100,82,135,26213,86,135,26325,89,135,26438,86,135,26550,82,135,26662,86,135,26775,89,135,26888,86,135,27000,82,135,27112,86,135,27225,89,135,27338,86,135,27450,82,135,27562,86,135],
  [23400,70,135,23625,72,135,23850,74,135,24075,75,135,24300,77,135,24525,79,135,24750,80,135,24975,81,135],
  [25200,82,2430],
];
const LOOK = [
  // colour, how thick, how bright while it waits
  ["#ffcb71", 7, 0.62],
  ["#39d8c4", 13, 0.62],
  ["#7581ff", 5, 0.34],
  ["#ee518c", 3, 0.26],
  ["#47b1ff", 3, 0.24],
  ["#b97afa", 3.5, 0.42],
  ["#ff9f44", 4, 0.42],
  ["#ff6959", 6, 0.42],
];
const [SINGER, ORK] = [0, 1];
const DRUMS = 4;
const NARROW = 9; // how many seconds a phone shows at once
const parts = NOTES.map((n, part) =>
  Array.from({ length: n.length / 3 }, (_, i) => ({
    at: n[i * 3] / 1000,
    key: n[i * 3 + 1],
    long: n[i * 3 + 2] / 1000,
    part,
  })),
);
const sung = parts[SINGER].filter((n, i, all) => i === all.length - 1 || all[i + 1].at > n.at);
// The high note that breaks: the longest one right before a quick run down
const broken = sung.find((n, i) => {
  const run = sung.slice(i + 1, i + 7);
  return n.long > 0.5 && run.length > 5 && run.every((m, k) => m.key < (k ? run[k - 1] : n).key);
});
const landing = broken && sung.find((n, i) => n.at > broken.at && sung[i + 1]?.at - n.at > 1);

const rise = (x) => Math.min(1, Math.max(0, x));
const soft = (x) => rise(x) ** 2 * (3 - 2 * rise(x));

export function lesson(root) {
  const $ = (s) => root.querySelector(s),
    canvas = $("canvas"),
    g = canvas.getContext("2d"),
    run = $(".run"),
    bar = $(":scope > input"),
    clock = $("time"),
    makers = [...root.querySelectorAll("li")];
  let ctx,
    master,
    sound,
    source,
    from = 0,
    since = 0,
    playing = false,
    busy = false,
    begun = false,
    cracked = false,
    seen = false,
    failed = false,
    frame = 0,
    W = 0,
    H = 0,
    path = [];

  const now = () =>
    playing
      ? Math.max(0, Math.min(LONG, from + ctx.currentTime - since - (ctx.outputLatency || 0)))
      : from;

  // where a key stands: the singer's voice has the most room, since that's where it all happens
  const up = (k) => (k < 50 ? (k - 28) * 1.9 : k < 72 ? 41.8 + (k - 50) * 6.6 : 187 + (k - 72) * 2.1);
  const view = (t) => {
    const pad = 10,
      narrow = W < 620;
    if (!narrow) return { x: (s) => pad + (s / LONG) * (W - 2 * pad), s: (W - 2 * pad) / LONG };
    // a phone follows the song; before it starts, it shows the way up to the high note
    const s = W / NARROW;
    let left = begun ? t - NARROW * 0.34 : broken.at - NARROW * 0.62;
    if (calm.matches && begun) left = Math.floor(t / (NARROW - 1)) * (NARROW - 1) - 0.4;
    left = Math.min(LONG + 0.3 - NARROW, Math.max(-0.3, left));
    return { x: (v) => (v - left) * s, s };
  };
  const y = (k) => H - 46 - (up(k) / 224) * (H - 70);
  const drum = (k) => H - (k === 36 || k === 41 ? 7 : k === 42 ? 27 : 17);
  const glow = (x, at, r, color, much) => {
    const c = g.createRadialGradient(x, at, 0, x, at, r);
    c.addColorStop(0, color);
    c.addColorStop(1, color.slice(0, 7) + "00");
    g.globalAlpha = much;
    g.fillStyle = c;
    g.fillRect(x - r, at - r, r * 2, r * 2);
  };
  const pill = (x, at, w, h) => {
    g.beginPath();
    g.roundRect(x, at - h / 2, Math.max(w, h * 0.7), h, Math.min(h / 2, 3));
    g.fill();
  };

  // an ork has no round corners
  const rough = (x, at, w, h, seed) => {
    const n = Math.max(7, Math.round(w / 6)),
      off = (i) => (i % 2) * 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(i * 12.9 + seed * 7.3));
    g.beginPath();
    for (let i = 0; i <= n; i++) g.lineTo(x + (w * i) / n, at - h * (0.34 + 0.34 * off(i)));
    for (let i = n; i >= 0; i--) g.lineTo(x + (w * i) / n, at + h * (0.34 + 0.34 * off(i + 40)));
    g.fill();
  };

  function draw() {
    const t = now(),
      v = view(t),
      moves = !calm.matches;
    g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, W, H);
    // the thud when the singer lands
    const thud = landing && moves ? t - landing.at - landing.long - 0.08 : -1;
    if (playing && thud > 0 && thud < 0.35) g.translate(0, Math.sin(thud * 70) * 3.2 * (1 - thud / 0.35));
    g.globalCompositeOperation = "lighter";
    // the way the singer goes, as dots, and brighter where the light has just been
    for (const [a, b, much] of begun && moves ? [[0, LONG, 0.3], [t - 1.1, t, 0.55], [t - 0.45, t, 0.9]] : [[0, LONG, 0.34]]) {
      const i = Math.max(0, Math.ceil((a - sung[0].at) * 60)),
        j = Math.min(path.length, Math.ceil((b - sung[0].at) * 60));
      if (j - i < 2) continue;
      g.beginPath();
      for (let k = i; k < j; k++) g.lineTo(v.x(sung[0].at + k / 60), path[k]);
      g.globalAlpha = much;
      g.strokeStyle = LOOK[SINGER][0];
      g.lineWidth = 1.6;
      g.lineCap = g.lineJoin = "round";
      g.setLineDash(b === t ? [] : [0.1, 4.2]);
      g.stroke();
    }
    g.setLineDash([]);
    const grow = Math.min(1.35, Math.max(1, H / 270));
    for (const order of [4, 3, 2, 7, 5, 6, 1, 0])
      for (const n of parts[order]) {
        const [color, thin, rest] = LOOK[n.part],
          thick = thin * grow,
          long = n.part === ORK ? Math.max(0.62, n.long) : n.long,
          x = v.x(n.at),
          w = Math.max(2, long * v.s - 1.2);
        if (x > W + 60 || x + w < -60) continue;
        const at = n.part === DRUMS ? drum(n.key) : y(n.key),
          into = t - n.at,
          on = begun && into >= 0 && into < Math.max(long, 0.12),
          tail = begun && into >= 0 ? Math.exp(-Math.max(0, into - long) * 5) : 0,
          lit = on ? 1 : tail;
        if (lit > 0.03) glow(x + Math.min(w, Math.max(0, into) * v.s), at, thick * 2 + 20, color + "aa", lit * 0.55);
        g.fillStyle = color;
        g.globalAlpha = rest + (1 - rest) * lit;
        if (n === broken && cracked) {
          // it stays in two pieces, until the page is opened again
          const half = w * 0.56,
            open = moves ? soft((t - crackAt) / 0.16) : 1,
            fallen = begun && t >= crackAt ? open : 1;
          for (const [side, px, turn] of [
            [-1, x, -0.05],
            [1, x + half, 0.3],
          ]) {
            g.save();
            g.translate(px + (side < 0 ? 0 : 3 * fallen), at + (side < 0 ? 0 : 5 * fallen));
            g.rotate(turn * fallen);
            g.beginPath();
            const e = thick / 2;
            if (side < 0) for (const p of [[0, -e], [half + 1, -e], [half - 2.5, -e / 3], [half + 1.5, e / 3], [half - 1.5, e], [0, e]]) g.lineTo(...p);
            else for (const p of [[1, -e], [w - half, -e], [w - half, e], [-1.5, e], [1.5, e / 3], [-2.5, -e / 3]]) g.lineTo(...p);
            g.fill();
            g.restore();
          }
          continue;
        }
        const shake = n === broken && on && moves ? soft((into - 0.12) / 0.5) * 2.4 : 0,
          big = on && moves ? 1 + 0.3 * Math.abs(Math.sin(into * 30)) : 1;
        if (n.part === ORK) rough(x, at, w, thick * big, n.key + (on && moves ? Math.floor(into * 22) : 0));
        else pill(x, at + Math.sin(t * 95) * shake, w, thick);
      }
    if (begun) {
      const x = v.x(t);
      g.globalAlpha = 0.5;
      g.fillStyle = "#fff";
      g.fillRect(x - 0.5, 4, 1, H - 8);
      // splinters of the high note
      const s = t - crackAt;
      if (cracked && moves && s > 0 && s < 0.8) {
        g.fillStyle = LOOK[SINGER][0];
        for (let i = 0; i < 9; i++) {
          const a = -2.9 + i * 0.33,
            far = 46 + ((i * 37) % 40);
          g.globalAlpha = 1 - s / 0.8;
          g.save();
          g.translate(v.x(crackAt) + Math.cos(a) * far * s, y(broken.key) + Math.sin(a) * far * s + 190 * s * s);
          g.rotate(s * (i - 4) * 3);
          g.fillRect(-2, -1, 4 - (i % 3), 2);
          g.restore();
        }
      }
      const b = ball(t, moves);
      glow(x, b.y, 26, "#ffcb71ff", 0.5 * b.lit);
      g.globalAlpha = 0.35 + 0.65 * b.lit;
      g.fillStyle = "#fff6e2";
      g.beginPath();
      g.ellipse(x, b.y, 5.4 * b.wide, 5.4 / b.wide, 0, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    const clocked = (s) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
    if (!failed) clock.textContent = `${clocked(begun ? t : 0)} / ${clocked(LONG)}`;
    if (document.activeElement !== bar || playing) bar.value = t * 10;
    makers.forEach((m, i) =>
      m.classList.toggle(
        "on",
        playing && parts[i].some((n) => t >= n.at && t < n.at + Math.max(n.long, i === ORK ? 0.62 : 0.14)),
      ),
    );
  }
  const crackAt = broken.at + broken.long;
  // the singer: a light that hops from note to note, trembles on the high one, and falls
  function ball(t, moves) {
    let i = sung.findLastIndex((n) => n.at <= t);
    const n = sung[Math.max(0, i)],
      next = sung[i + 1],
      sits = y(n.key) - 9.5;
    if (i < 0) return { y: sits, lit: 0.5, wide: 1 };
    const into = t - n.at,
      sings = into < n.long;
    if (!moves) return { y: sits, lit: sings ? 1 : 0.5, wide: 1 };
    const squash = 1 + 0.32 * Math.exp(-into * 16);
    if (n === broken && sings) {
      const k = soft((into - 0.12) / 0.5);
      return { y: sits + Math.sin(t * 95) * 2.4 * k - 2 * k, lit: 1, wide: 1 - 0.14 * k };
    }
    // a hop towards the next note, which begins shortly before it
    const gap = next ? next.at - n.at : 9,
      hop = Math.min(0.24, gap),
      p = next ? rise((into - (gap - hop)) / hop) : 0;
    if (!p) return { y: sits, lit: sings ? 1 : 0.5, wide: squash };
    const to = y(next.key) - 9.5,
      high = gap < 0.09 ? 0 : Math.min(16, 70 * hop);
    return { y: sits + (to - sits) * p - high * 4 * p * (1 - p), lit: sings ? 1 : 0.7, wide: 1 - 0.1 * Math.sin(p * Math.PI) };
  }

  const tick = () => {
    frame = 0;
    const t = now();
    if (playing && t >= crackAt) cracked = true;
    if (playing && t >= LONG) {
      stop();
      from = 0;
      begun = false;
      say();
    }
    if (seen) draw();
    if (playing) wake();
  };
  const wake = () => {
    frame ||= requestAnimationFrame(tick);
  };
  const say = () => {
    run.innerHTML = `<svg width="18" height="20" viewBox="0 0 18 20" fill="currentColor" aria-hidden="true"><path d="${playing || busy ? "M1 1h5v18H1zM12 1h5v18h-5z" : "M1 0 18 10 1 20z"}"/></svg>`;
    run.ariaLabel = (playing ? "Pause " : "Play ") + $("h2").textContent;
    root.classList.toggle("busy", busy);
  };
  const stop = () => {
    source?.stop();
    source = null;
    playing = false;
  };
  const start = (at) => {
    source?.stop();
    source = ctx.createBufferSource();
    source.buffer = sound;
    source.connect(master);
    source.start(0, at);
    from = at;
    since = ctx.currentTime;
    playing = begun = true;
    // only one thing sounds at a time
    document.dispatchEvent(new CustomEvent("sounds", { detail: root }));
    say();
    wake();
  };
  async function press() {
    if (busy) return;
    if (playing) {
      const at = now();
      stop();
      from = at;
      say();
      wake();
      return;
    }
    ctx ??= new AudioContext();
    master ??= out(ctx);
    ctx.resume();
    volume.hear(root);
    if (!sound) {
      busy = true;
      failed = false;
      say();
      try {
        const r = await fetch("/art/v1/singing-lesson.m4a");
        if (!r.ok) throw Error(r.status);
        sound = await ctx.decodeAudioData(await r.arrayBuffer());
      } catch {
        failed = true;
        clock.textContent = "No sound";
      }
      busy = false;
      if (!sound) {
        say();
        return;
      }
    }
    start(from);
  }
  const seek = (to) => {
    const at = Math.min(LONG - 0.05, Math.max(0, to));
    begun = true;
    if (playing) start(at);
    else {
      from = at;
      wake();
    }
  };
  run.onclick = press;
  bar.max = Math.floor(LONG * 10);
  bar.oninput = () => seek(bar.value / 10);
  canvas.onclick = (e) => {
    const r = canvas.getBoundingClientRect(),
      v = view(now());
    seek((e.clientX - r.left - v.x(0)) / v.s);
  };
  document.addEventListener("sounds", (e) => {
    if (e.detail !== root && playing) press();
  });
  new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect(),
      k = Math.min(2, Math.max(1, devicePixelRatio));
    if (!r.width) return;
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    path = Array.from({ length: Math.ceil((sung.at(-1).at + 0.3 - sung[0].at) * 60) }, (_, i) => ball(sung[0].at + i / 60, true).y + 2);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
  }).observe(canvas);
  calm.addEventListener("change", wake);
  speaker(root, () => (volume.off ? volume.hear() : volume.mute(root)));
  say();
}
