// What a visitor does, off screen and without a speaker: node site/tools/test.cjs URL JOB
// Pictures it takes go into the current folder. PLAYWRIGHT and CHROME say where those are.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const [, , base, what] = process.argv;
const say = (...a) => console.log(what + ":", ...a);

async function open(options = {}) {
  const b = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--mute-audio", "--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  p.on("pageerror", (e) => say("ERROR", e.message));
  p.on("console", (m) => m.type() === "error" && say("console", m.text().slice(0, 200)));
  // listen in on what the page plays, without a speaker
  await p.addInitScript(() => {
    window.made = [];
    window.clips = [];
    const C = window.AudioContext;
    window.AudioContext = class extends C {
      constructor(o) {
        super(o);
        window.made.push(this);
        this.a = this.createAnalyser();
        this.a.fftSize = 4096;
        this.a.connect(super.destination);
      }
      get destination() {
        return this.a ?? super.destination;
      }
    };
    window.rms = () => {
      const c = window.made[0];
      if (!c) return null;
      const d = new Float32Array(4096);
      c.a.getFloatTimeDomainData(d);
      return +Math.sqrt(d.reduce((s, x) => s + x * x, 0) / 4096).toFixed(4);
    };
    const load = HTMLMediaElement.prototype.load;
    HTMLMediaElement.prototype.load = function () {
      window.clips.push(this);
      return load.call(this);
    };
  });
  await p.goto(base);
  await p.waitForTimeout(3500);
  return [b, p];
}
const state = (p) =>
  p.evaluate(() => ({
    bar: +(document.querySelector(".play > input").value / 30).toFixed(2),
    clip: +window.clips[0].currentTime.toFixed(2),
    rate: +window.clips[0].playbackRate.toFixed(3),
    paused: window.clips[0].paused,
    rms: window.rms(),
    sound: document.querySelector(".sound").textContent,
    corner: document.querySelector(".corner span").textContent,
  }));
const pressed = (p) => p.locator('[aria-pressed="true"][data-part]').count();

const jobs = {
  async sound() {
    const [b, p] = await open();
    say("before any click", await state(p), "audio contexts", await p.evaluate(() => window.made.length));
    await p.click(".sound");
    await p.waitForTimeout(1500);
    say("on", await state(p));
    await p.waitForTimeout(2500);
    say("later", await state(p));
    await p.click(".run");
    await p.waitForTimeout(600);
    say("paused", await state(p));
    await p.click(".run");
    await p.waitForTimeout(600);
    say("playing again", await state(p));
    const r = await p.locator(".play > input").boundingBox();
    await p.mouse.move(r.x + r.width * 0.3, r.y + 20);
    await p.mouse.down();
    for (let i = 3; i < 10; i++) {
      await p.mouse.move(r.x + (r.width * i) / 10, r.y + 20);
      await p.waitForTimeout(60);
    }
    say("scrubbing", await state(p));
    await p.mouse.up();
    await p.waitForTimeout(700);
    say("let go", await state(p));
    let low = 9;
    const begun = Date.now();
    while (Date.now() - begun < 4500) low = Math.min(low, await p.evaluate(() => window.rms()));
    say("lowest level over the join", low, await state(p));
    await p.click(".sound");
    await p.waitForTimeout(500);
    say("off", await state(p));
    await b.close();
  },
  // one level for both players: node test.cjs URL volume
  async volume() {
    const [b, p] = await open();
    const look = (label) =>
      p.evaluate(() => {
        const of = (c) => {
          const d = new Float32Array(4096);
          c.a.getFloatTimeDomainData(d);
          return +Math.sqrt(d.reduce((s, x) => s + x * x, 0) / 4096).toFixed(4);
        };
        const at = (s) => {
          const e = document.querySelector(s),
            l = e.querySelector(".level");
          return [e.querySelector(".sound").textContent, l.hidden ? "no slider" : l.value, l.ariaValueText].join("|");
        };
        let kept;
        try {
          kept = localStorage.getItem("volume");
        } catch (e) {
          kept = e.name;
        }
        return { top: at(".play"), song: at(".lesson"), kept, heard: window.made.map(of) };
      }).then((s) => say(label, JSON.stringify(s)));
    const wait = (ms) => p.waitForTimeout(ms);
    const top = p.locator(".play .level"),
      song = p.locator(".lesson .level");
    await look("before any click");
    await p.evaluate(() => document.querySelector(".lesson").scrollIntoView({ block: "center" }));
    await wait(1200);
    await song.focus();
    for (let i = 0; i < 10; i++) await p.keyboard.press("ArrowLeft");
    await wait(300);
    await look("half, set at the song, nothing playing");
    await p.click(".lesson .run");
    await wait(2500);
    await look("song at half");
    await p.keyboard.press("Tab");
    await p.click(".lesson .sound");
    await wait(300);
    await look("song muted");
    await p.click(".lesson .run");
    await p.click(".lesson .run");
    await wait(500);
    await look("paused and played again: still muted");
    await p.click(".lesson .sound");
    await wait(1200);
    await look("and back");
    await p.evaluate(() => scrollTo(0, 0));
    await p.click(".play .sound");
    await wait(2500);
    await look("top on: the song stops");
    const r = await top.boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + 22);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width + 9, r.y + 24, { steps: 8 });
    await wait(300);
    await look("pulled all the way up");
    await p.mouse.move(r.x - 9, r.y + 24, { steps: 8 });
    await wait(300);
    await look("pulled all the way down");
    await p.mouse.up();
    await p.click(".play .sound");
    await wait(600);
    await look("a click brings it back");
    await p.click(".play .sound");
    await wait(300);
    await look("top off");
    await p.click(".play .sound");
    await wait(600);
    await look("top on");
    await p.click(".play .sound");
    await p.click(".lesson .run");
    await wait(1500);
    await look("play on the song after the top was switched off");
    await p.reload();
    await wait(3500);
    await look("the next visit");
    await b.close();
  },
  async parts() {
    const [b, p] = await open();
    await p.click(".corner");
    await p.waitForTimeout(2200);
    const levels = [];
    for (let i = 0; i < 9; i++) {
      await p.click(`[data-part="${i}"]`);
      await p.waitForTimeout(i ? 500 : 1800);
      let most = 0;
      for (let k = 0; k < 10; k++) {
        most = Math.max(most, await p.evaluate(() => window.rms()));
        await p.waitForTimeout(90);
      }
      levels.push(most);
    }
    say("each part alone", levels.join(" "));
    await p.click('[data-part="8"]');
    await p.waitForTimeout(500);
    say("all again", await state(p), "pressed", await pressed(p));
    const f = await p.locator('[data-part="3"]').boundingBox();
    await p.mouse.move(f.x + 300, f.y + 12);
    await p.mouse.down();
    await p.mouse.move(f.x + 460, f.y + 14, { steps: 12 });
    await p.screenshot({ path: "pulled.png" });
    await p.mouse.up();
    await p.waitForTimeout(300);
    say("after pulling the panel by a part, pressed", await pressed(p));
    await b.close();
  },
  async keys() {
    const [b, p] = await open();
    const at = () =>
      p.evaluate(() => {
        const a = document.activeElement;
        return (a.textContent.trim().slice(0, 18) || a.ariaLabel || a.tagName).replace(/\s+/g, " ");
      });
    const walk = async (n) => {
      const seen = [];
      for (let i = 0; i < n; i++) {
        await p.keyboard.press("Tab");
        seen.push(await at());
      }
      return seen.join(" > ");
    };
    say("tab", await walk(10));
    await p.focus(".hold");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(2000);
    say("enter", (await state(p)).corner);
    say("tab on the back", await walk(3));
    await p.screenshot({ path: "focus.png" });
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1500);
    say("a part by key: pressed", await pressed(p), await state(p));
    await p.focus(".hold");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(1800);
    say("escape", (await state(p)).corner);
    await p.focus(".play > input");
    await p.keyboard.press("Home");
    await p.waitForTimeout(300);
    say("home on the time", await state(p));
    for (const q of await p.$$(".how button")) await q.click();
    say("copy buttons", await p.$$eval(".how button", (l) => l.map((x) => x.textContent)));
    await b.close();
  },
  async links() {
    const [b, p] = await open();
    say("the big button leads to", await p.getAttribute(".download", "href"));
    const all = [...new Set(await p.$$eval("a", (a) => a.map((x) => x.href)))];
    for (const u of all) {
      const r = await fetch(u).catch((e) => ({ status: e.message }));
      say(r.status, u);
    }
    await p.goto(base + "nowhere");
    await p.waitForTimeout(500);
    await p.screenshot({ path: "lost.png" });
    await b.close();
  },
  async calm() {
    const [b, p] = await open({ reducedMotion: "reduce" });
    say("still", await state(p));
    await p.click(".corner");
    await p.waitForTimeout(700);
    say("turned", (await state(p)).corner);
    await p.click(".run");
    await p.waitForTimeout(800);
    say("played when asked", await state(p));
    await b.close();
  },
  async sandbox() {
    const [b, p] = await open();
    const f = p.frames()[1];
    const look = () =>
      f.evaluate(() => ({
        body: document.body.className,
        below: document.querySelector(".below").className,
        clips: window.clips.map((c) => [c.currentTime.toFixed(1), c.paused, c.videoWidth]),
        sound: document.querySelector(".sound").textContent,
        rms: window.rms(),
      }));
    say(f?.url(), await look());
    await f.click(".sound");
    await p.waitForTimeout(1500);
    say(await look());
    await f.click(".corner");
    await p.waitForTimeout(2000);
    await f.click('[data-part="2"]');
    await p.waitForTimeout(1500);
    say(await look());
    await p.screenshot({ path: "sandbox.png" });
    await b.close();
  },
  async sizes() {
    const sizes = [[1920, 1080], [1280, 720], [1024, 768], [820, 1180], [360, 640], [844, 390]];
    for (const [w, h] of sizes) {
      const [b, p] = await open({ viewport: { width: w, height: h } });
      await p.screenshot({ path: `s-${w}.png` });
      say(w, "wider than the screen by", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
      await b.close();
    }
  },
};
jobs[what]().catch((e) => {
  say("FAILED", e.message);
  process.exit(1);
});
