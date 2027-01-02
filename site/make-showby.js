// The copy that runs in Showby's frame: relative addresses, and nothing that needs an origin. bun make-showby.js OUT
import { cpSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
const out = process.argv[2], from = import.meta.dir + "/public";
cpSync(from, out, { recursive: true, filter: (f) => !/_headers$|404\.html$/.test(f) });
const change = (name, pairs) => {
  let text = readFileSync(out + "/" + name, "utf8");
  for (const [a, b] of pairs) {
    if (!text.match(a)) throw Error(name + " changed: " + a);
    text = text.replace(a, b);
  }
  writeFileSync(out + "/" + name, text);
};
change("index.html", [
  [/<link rel="canonical"[^>]*>\s*/, ""],
  [/<meta\s+(?:property="og:|name="twitter:)[^>]*>\s*/g, ""],
  [/(src|href|srcset)="\/(?!\/)([^"]+)"/g, '$1="$2"'],
  [/href="\/"/g, 'href="#"'],
]);
change("style.css", [[/url\(\//g, "url("]]);
for (const f of readdirSync(out)) if (f.endsWith(".js") && /["`]\/art\//.test(readFileSync(out + "/" + f, "utf8"))) change(f, [[/(["`])\/art\//g, "$1art/"]]);
// The frame may open no other site, so a link says where it leads instead.
change("page.js", [
  [/\/\/ Ask for the newest release once[\s\S]*$/, `for (const a of document.querySelectorAll('a[href^="https:"]'))
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const was = a.dataset.said ?? (a.dataset.said = a.textContent.trim());
    a.lastChild.textContent = "Opens " + a.hostname + " online";
    setTimeout(() => (a.lastChild.textContent = was), 2200);
  });
`],
  [/async function newest\(\) \{[\s\S]*?\n\}\n/, ""],
]);
// volume.js may ask for the storage: it goes on without where that is forbidden
for (const f of readdirSync(out)) if (/\.(html|js|css)$/.test(f) && f !== "volume.js") {
  const bad = readFileSync(out + "/" + f, "utf8").match(/(?:src|href|srcset)="\/[^"]*"|url\(\/|["`]\/art\/|\b(?:local|session)Storage\b|indexedDB/);
  if (bad) throw Error(f + " still has " + bad[0]);
}
console.log(readdirSync(out, { recursive: true }).length + " files in " + out);
