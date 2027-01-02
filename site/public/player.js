import { calm } from "./hold.js";
import { SECONDS, PARTS } from "./song.js";
import { START } from "./film.js";
import { out, speaker, volume } from "./volume.js";

const PAD = 0.1; // each sound holds this much of the loop on both ends, so the join can't be heard
const QUIET = [1, 1.3, 1, 1.9, 1.2, 1.3, 1.2, 1.9, 3.2]; // a part on its own may be louder than in the song
const wrap = (t) => ((t % SECONDS) + SECONDS) % SECONDS;

// The film's clock, its sound and its controls. The picture follows the sound when it is on.
export function player(el, f, signal) {
  let h;
  const run = el.querySelector(".run"),
    bar = el.querySelector(".play input");
  let playing = !calm.matches,
    ready = false,
    from = START,
    since = 0,
    seen = true,
    loud = false,
    busy = false,
    held = false,
    jumped = 0,
    missing = false,
    ctx,
    master,
    song,
    parts,
    voices = [],
    alone = null;
  const hear = () => loud && playing && voices.length > 0;
  const now = () => {
    if (hear()) return wrap(from + ctx.currentTime - since - (ctx.outputLatency || 0));
    return f.clip && !f.clip.seeking && !held ? wrap(f.clip.currentTime) : from;
  };
  const load = async (name) => {
    const r = await fetch(`/art/v1/${name}.m4a`, { signal });
    if (!r.ok) throw Error(name);
    return ctx.decodeAudioData(await r.arrayBuffer());
  };
  const hush = () => {
    for (const v of voices) {
      v.level.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      v.source.stop(ctx.currentTime + 0.1);
    }
    voices = [];
  };
  const mix = () =>
    voices.forEach((v) =>
      v.level.gain.setTargetAtTime(
        v.part === alone ? (alone === null ? 1 : QUIET[alone]) : 0,
        ctx.currentTime,
        0.03,
      ),
    );
  const voice = (buffer, part, at) => {
    const source = ctx.createBufferSource(),
      level = ctx.createGain();
    Object.assign(source, { buffer, loop: true, loopStart: PAD, loopEnd: PAD + SECONDS });
    level.gain.value = 0;
    source.connect(level).connect(master);
    source.start(0, PAD + at);
    voices.push({ source, level, part });
  };
  // everything starts here: from this moment of the song, heard or not
  const go = (to) => {
    from = wrap(to);
    if (ctx) hush();
    if (f.clip) f.clip.currentTime = from;
    jumped = performance.now();
    if (loud && playing) {
      document.dispatchEvent(new CustomEvent("sounds", { detail: el }));
      since = ctx.currentTime;
      voice(song, null, from);
      parts?.forEach((b, i) => voice(b, i, from));
      mix();
    }
    turn();
    h?.wake();
  };
  const turn = () => {
    if (!f.clip) return;
    f.clip.playbackRate = 1;
    if (playing && !held && (seen || loud)) {
      if (f.clip.paused)
        f.clip.play().catch((e) => {
          // a phone that saves power only plays when asked
          if (e.name !== "NotAllowedError") return;
          playing = false;
          say();
        });
    } else f.clip.pause();
  };
  // keep the picture with the sound: a little faster or slower, and a jump only when far off
  const follow = () => {
    if (!hear() || !f.clip || f.clip.seeking || !seen) return;
    let d = f.clip.currentTime - now();
    if (d > SECONDS / 2) d -= SECONDS;
    if (d < -SECONDS / 2) d += SECONDS;
    if (Math.abs(d) > 0.25) {
      if (performance.now() - jumped < 700) return;
      jumped = performance.now();
      f.clip.currentTime = now();
    } else {
      const rate = Math.abs(d) < 0.02 ? 1 : 1 - Math.max(-0.08, Math.min(0.08, d * 0.6));
      if (Math.abs(f.clip.playbackRate - rate) > 0.004) f.clip.playbackRate = rate;
    }
  };
  const say = () => {
    run.innerHTML = `<svg width="18" height="20" viewBox="0 0 18 20" fill="currentColor" aria-hidden="true"><path d="${playing ? "M1 1h5v18H1zM12 1h5v18h-5z" : "M1 0 18 10 1 20z"}"/></svg>`;
    run.ariaLabel = playing ? "Pause" : "Play";
    show();
  };
  // Sound only ever starts from a click. The parts are fetched when one is wanted.
  const start = async (wanted) => {
    ctx ??= new AudioContext({ sampleRate: 48000 });
    master ??= out(ctx);
    ctx.resume();
    if (busy) return false;
    if (song && (!wanted || parts)) return true;
    busy = true;
    missing = false;
    say();
    try {
      song ??= await load("open-world");
      if (wanted)
        parts ??= await Promise.all(PARTS.map((_, i) => load(`part-${i + 1}`)));
      return true;
    } catch {
      missing = true;
      return false;
    } finally {
      busy = false;
      if (missing && !signal.aborted) show();
    }
  };
  run.onclick = () => {
    const at = now();
    playing = !playing;
    go(at);
    say();
  };
  const quiet = () => {
    const at = now();
    loud = false;
    go(at);
    say();
  };
  const press = async () => {
    if (loud && !volume.off) {
      quiet();
      volume.mute(el);
      return;
    }
    volume.hear();
    if (loud && playing) return;
    if (!(await start(alone !== null)) || signal.aborted) return;
    const at = now();
    loud = true;
    playing = true;
    go(at);
    say();
  };
  // when another song starts, this one goes quiet and its picture goes on
  document.addEventListener(
    "sounds",
    (e) => {
      if (e.detail !== el && loud) quiet();
    },
    { signal },
  );
  f.buttons.forEach((b, i) =>
    b.addEventListener(
      "click",
      async () => {
        const next = alone === i ? null : i;
        alone = next;
        f.solo(next);
        h?.wake();
        const had = !!parts && loud && playing;
        volume.hear();
        if (!(await start(next !== null)) || signal.aborted) return;
        if (had) mix();
        else {
          const at = now();
          loud = true;
          playing = true;
          go(at);
        }
        say();
      },
      { signal },
    ),
  );
  bar.oninput = () => {
    held = true;
    if (ctx) hush();
    f.clip?.pause();
    from = bar.value / 30;
    // the next place only once the picture has reached the last one
    if (f.clip && !f.clip.seeking) f.clip.currentTime = from;
    h.wake();
  };
  const settle = () => {
    if (!held) return;
    held = false;
    go(bar.value / 30);
  };
  bar.onchange = settle;
  signal.addEventListener("abort", () => {
    if (ctx) hush();
    ctx?.close();
  });
  const see = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    turn();
    if (seen) h?.wake();
  });
  see.observe(el);
  // silent until somebody asks: then the slider takes the place of the words
  const show = speaker(
    el,
    press,
    () => (busy ? "Loading" : missing ? "No sound" : loud ? "" : "Sound off"),
    signal,
  );
  signal.addEventListener("abort", () => see.disconnect());
  say();
  return {
    get playing() {
      return playing && ready;
    },
    get seen() {
      return seen;
    },
    show() {
      const t = held ? from : now();
      if (held && f.clip && !f.clip.seeking && Math.abs(f.clip.currentTime - from) > 0.04)
        f.clip.currentTime = from;
      follow();
      f.at(t);
      if (!held && (document.activeElement !== bar || playing)) bar.value = t * 30;
    },
    start(holding) {
      h = holding;
      h.wake();
      f.load(signal).then(
        (clip) => {
          if (signal.aborted) return;
          ready = true;
          clip.onseeked = () => h.wake();
          go(hear() ? now() : from);
        },
        () => {
          if (!signal.aborted) el.classList.add("nofilm");
        },
      );
    },
  };
}
