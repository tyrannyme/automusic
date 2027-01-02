// Serve public/ on this computer, with the headers it has online. bun serve.js [port] [folder]
// SANDBOX=1 puts it in a frame without an origin, the way Showby shows it.
import { file, serve } from "bun";
const root = Bun.pathToFileURL((process.argv[3] ?? import.meta.dir + "/public") + "/").pathname;
const rules = (await file(root + "_headers").exists()) ? await file(root + "_headers").text() : "";
const csp = /Content-Security-Policy: (.*)/.exec(rules)?.[1];
serve({
  hostname: "127.0.0.1",
  port: Number(process.argv[2] ?? 4700),
  async fetch(request) {
    let path = decodeURIComponent(new URL(request.url).pathname);
    if (process.env.SANDBOX && path === "/frame")
      return new Response('<body style="margin:0"><iframe sandbox="allow-scripts" src="/index.html" style="border:0;width:100vw;height:100vh;display:block"></iframe>', { headers: { "content-type": "text/html" } });
    if (path.endsWith("/")) path += "index.html";
    const f = file(root + path.slice(1));
    const headers = process.env.SANDBOX ? { "access-control-allow-origin": "*" } : csp ? { "content-security-policy": csp } : {};
    if (await f.exists()) return new Response(f.stream(), { headers: { ...headers, "content-type": f.type, "content-length": f.size } });
    return new Response(file(root + "404.html"), { status: 404, headers });
  },
});
