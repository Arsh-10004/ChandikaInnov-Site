// Renders the still pictures in public/images from the site's own 3D scenes.
// Start the dev server, then: node tools/stills.mjs [name ...]
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const browser = process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const site = "http://localhost:5173";
const port = 9477;
// scene, size, camera, looking at, field of view; `show` places only these things: name: [x, z, height, turn]
const doc = (name, extra = {}) => ({ scene: "desk", size: [1200, 1000], show: { [name]: [0.3, 0.05, 0.001, 0.12], ...extra }, view: [[2.4, 4.85, 3.95], [3.0, 0, 0.42], 36] });
const wideDoc = (name, extra = {}) => ({ ...doc(name, extra), view: [[2.4, 4.9, 4.0], [3.0, 0, 0.42], 36] });
const stills = {
  software: doc("software", { pen: [0.45, 0.06, 0.0065, 1.3] }),
  ai: doc("ai"),
  websites: doc("websites", { pen: [0.45, 0.06, 0.0065, 1.3] }),
  laptop: { scene: "desk", screen: "erp", size: [1200, 1000], show: { laptop: [0.3, -0.05, 0.002, -0.12] }, view: [[2.2, 4.4, 7.4], [3.0, 1.15, -0.6], 33] },
  crm: { ...doc("crm", { pen: [0.4, 0.06, 0.0065, 1.2] }), view: [[2.5, 3.7, 2.9], [3.1, 0, 0.5], 34] },
  digitization: { scene: "desk", size: [1200, 1000], show: { promises: [0.3, 0.05, 0.0035, 0.14], digitization: [0.3017, 0.0619, 0.0105, 0.14], pen: [0.47, 0.08, 0.0065, 1.2] }, view: [[2.4, 5.4, 4.5], [3.15, 0, 0.25], 36] },
  cloud: wideDoc("cloud"),
  security: doc("security", { stapler: [0.47, -0.06, 0.0135, 1.15] }),
  rpa: wideDoc("rpa", { pen: [0.36, 0.2, 0.0065, 0.1] }),
  steps: { ...doc("steps", { pen: [0.45, 0.06, 0.0065, 1.3] }), view: [[2.4, 5.0, 4.0], [3.0, 0, 0.45], 36] },
  mark: { scene: "mark", size: [1200, 1000], view: [[-4.4, -1.6, 12.4], [0.1, -0.1, 0], 36] },
};
// Lists show the same things in a wider, closer cut.
for (const name of ["software", "ai", "websites", "laptop", "crm", "digitization", "cloud", "security", "rpa"]) {
  const { view: [from, to, fov], ...rest } = stills[name];
  stills[`${name}-small`] = { ...rest, size: [640, 400], view: [from, to, fov * 0.92] };
}
// The opening of the home page: as it starts, and the whole board (cut: x, y, width, height) for phones and reduced motion.
stills.hero = { scene: "hero", size: [1472, 826], progress: 0 };
stills["hero-small"] = { scene: "hero", size: [1472, 700], progress: 1, cut: [705, 40, 735, 620] };
const wanted = process.argv.slice(2);
const list = Object.entries(stills).filter(([name]) => !wanted.length || wanted.includes(name));

const edge = spawn(browser, ["--headless=new", "--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(path.join(os.tmpdir(), "stills-"))}`, "about:blank"], { stdio: "ignore" });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    await new Promise((r) => setTimeout(r, 250));
    page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((all) => all.find((x) => x.type === "page")).catch(() => null);
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { socket.onopen = r; });
  const waiting = new Map();
  let id = 0;
  socket.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); };
  const send = (method, params) => new Promise((r) => { waiting.set(++id, r); socket.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await send("Page.navigate", { url: `${site}/privacy` });
  await new Promise((r) => setTimeout(r, 2500));
  await run(`(async () => {
    const make = () => { const c = document.createElement("canvas"); Object.assign(c.style, { position: "fixed", inset: 0, zIndex: 99 }); document.body.append(c); return c; };
    const needs = ${JSON.stringify([...new Set(list.map(([, s]) => s.scene))])};
    if (needs.includes("desk")) { window.deskCanvas = make(); window.desk = await (await import("/app/desk/scene.ts")).createDesk(deskCanvas); window.docs = {}; for (const [name, make] of Object.entries((await import("/tools/documents.ts")).documents)) desk.world.add(docs[name] = make(desk.logos)); window.screens = { services: desk.screen.map }; for (const [name, make] of Object.entries((await import("/tools/documents.ts")).screens)) screens[name] = make(desk.logos); }
    if (needs.includes("mark")) { window.markCanvas = make(); window.mark = await (await import("/tools/mark.ts")).createMark(markCanvas); }
  })()`);
  for (const [name, { scene, size, progress = 0, show = null, screen = "services", view, cut = [0, 0, ...size] }] of list) {
    if (scene === "hero") {
      await send("Emulation.setDeviceMetricsOverride", { width: 1472, height: 900, deviceScaleFactor: 1.5, mobile: false });
      await run(`(async () => { if (window.hero) return; window.heroCanvas = document.createElement("canvas"); window.hero = await (await import("/app/hero/circuit.ts")).createCircuit(heroCanvas); })()`);
    }
    const data = await run(scene === "hero"
      ? `(() => {
          const [x, y, w, h] = ${JSON.stringify(cut)}, out = document.createElement("canvas");
          hero.resize(${size}, { left: 0, top: 0, width: 600, height: 400 }, 0);
          hero.frame(${progress}, 8, { x: 0, y: 0 });
          const k = heroCanvas.width / ${size[0]};
          Object.assign(out, { width: w * 1.4, height: h * 1.4 }).getContext("2d").drawImage(heroCanvas, x * k, y * k, w * k, h * k, 0, 0, out.width, out.height);
          return out.toDataURL("image/webp", 0.85);
        })()`
      : scene === "desk"
      ? `(() => {
          const show = ${JSON.stringify(show)}, all = { ...docs, ...Object.fromEntries(Object.entries(desk.things).map(([k, t]) => [k, t.object])) };
          desk.screen.map = desk.screen.emissiveMap = screens.${screen};
          desk.resize(${size}); desk.pose(${progress});
          for (const [k, o] of Object.entries(all)) {
            o.visible = show ? k in show : !(k in docs);
            if (show?.[k]) { const [x, z, y, turn] = show[k]; o.position.set(x, y, z); o.rotation.y = turn; }
          }
          ${view ? `desk.still(${view.map((v) => JSON.stringify(v))})` : `desk.pose(${progress})`};
          return deskCanvas.toDataURL("image/webp", 0.88);
        })()`
      : `mark(${size}, ${view.map((v) => JSON.stringify(v))}), markCanvas.toDataURL("image/webp", 0.9)`);
    writeFileSync(`public/images/${name}.webp`, Buffer.from(data.split(",")[1], "base64"));
    console.log(name, Math.round((data.length * 0.75) / 1024) + " kB");
  }
  socket.close();
} finally {
  edge.kill();
}
