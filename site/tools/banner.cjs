// The README's banner: PLAYWRIGHT=… node tools/banner.cjs OUT.png
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const fs = require("node:fs"), path = require("node:path");
const types = { html: "text/html", css: "text/css", js: "text/javascript", svg: "image/svg+xml", webp: "image/webp", woff2: "font/woff2" };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  const p = await b.newPage({ viewport: { width: 1280, height: 400 } });
  await p.route("http://banner/**", (r) => {
    const name = new URL(r.request().url()).pathname.slice(1);
    const own = path.join(__dirname, name), shared = path.join(__dirname, "../public", name);
    r.fulfill({ contentType: types[name.split(".").pop()], body: fs.readFileSync(fs.existsSync(own) ? own : shared) });
  });
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("http://banner/banner.html");
  await p.waitForTimeout(600);
  await p.screenshot({ path: process.argv[2], omitBackground: true });
  await b.close();
})();
