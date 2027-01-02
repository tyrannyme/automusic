// How loud the page is. One level for every player, kept for the next visit.
const KEY = "volume";
let level = 1, // where the slider stands, 0 to 1
  kept = 1, // and where it stood before somebody began to pull it
  off = null; // the player the sound was switched off at
try {
  const was = Number(localStorage.getItem(KEY));
  if (was > 0 && was <= 1) level = kept = was;
} catch {} // a frame without an origin keeps nothing

const outs = new Set(),
  shown = new Set();
// half way sounds half as loud: that is 10 decibels less
const strength = () => (off ? 0 : level ** (5 / 3));
const change = () => {
  for (const o of outs) o.gain.setTargetAtTime(strength(), o.context.currentTime, 0.02);
  for (const show of shown) show();
};

export const volume = {
  get off() {
    return !!off;
  },
  mute(el) {
    off = el;
    change();
  },
  // Pressing play asks to hear a song, unless the sound was switched off at that very song.
  hear(unless) {
    if (!off || off === unless) return;
    off = null;
    change();
  },
};

// Everything a player sounds goes through here.
export function out(ctx) {
  const o = ctx.createGain();
  o.gain.value = strength();
  o.connect(ctx.destination);
  outs.add(o);
  ctx.addEventListener("statechange", () => ctx.state === "closed" && outs.delete(o));
  return o;
}

// The speaker beside a player's time. `words` is what stands there instead of the slider while the player is silent.
export function speaker(el, press, words, signal) {
  const button = el.querySelector(".sound"),
    slider = el.querySelector(".level");
  const show = () => {
    const say = words?.(),
      loud = !off && !say,
      much = loud ? level : 0;
    button.ariaPressed = String(loud);
    button.innerHTML = `<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><path fill="currentColor" d="M0 6h4l6-6v20l-6-6H0z"/><path fill="none" stroke="currentColor" stroke-width="2" d="${loud ? "M13.5 6v8" + (level > 0.33 ? "M17 3v14" : "") + (level > 0.66 ? "M20.5 0v20" : "") : "m14 7 6 6m0-6-6 6"}"/></svg><span${say ? "" : ' class="vh"'}>${say || (loud ? "Sound on" : "Sound off")}</span>`;
    button.classList.toggle("told", !!say);
    slider.hidden = !!say;
    slider.value = much * 100;
    slider.ariaValueText = Math.round(much * 100) + "%";
  };
  button.onclick = press;
  slider.oninput = () => {
    const to = slider.value / 100;
    // pulled all the way down it is off, and a click brings back where it was
    level = to || Math.max(kept, 0.3);
    off = to ? null : el;
    change();
  };
  slider.onchange = () => {
    kept = level;
    try {
      localStorage.setItem(KEY, level);
    } catch {}
  };
  shown.add(show);
  signal?.addEventListener("abort", () => shown.delete(show));
  show();
  return show;
}
