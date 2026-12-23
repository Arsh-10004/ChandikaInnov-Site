// Copies the finished site to docs/, the folder GitHub Pages serves. Runs as part of: npm run build
import { cpSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { base } from "../vite.config.ts";

rmSync("docs", { recursive: true, force: true });
cpSync("build/client", "docs", { recursive: true });
// The page for unknown and old addresses. With a base address the real pages sit in a folder of that name, and this one takes index.html.
renameSync(base === "/" ? "docs/__spa-fallback.html" : "docs/index.html", "docs/404.html");
if (base !== "/") {
  cpSync(`docs${base}`, "docs", { recursive: true });
  rmSync(`docs${base}`, { recursive: true });
}
writeFileSync("docs/.nojekyll", ""); // serve the files as they are
