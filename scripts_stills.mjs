import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
const [, , id, outDir, scale, ...frames] = process.argv;
const browserExecutable = fs.readdirSync("/opt/pw-browsers").filter((d) => /^chromium_headless_shell-\d+$/.test(d)).map((d) => `/opt/pw-browsers/${d}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const serveUrl = await bundle({ entryPoint: "src/index.ts", publicDir: process.env.PUBLIC_DIR || undefined });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
fs.mkdirSync(outDir, { recursive: true });
for (const f of frames) {
  await renderStill({ serveUrl, composition, frame: Number(f), output: `${outDir}/f${String(f).padStart(4, "0")}.png`, scale: Number(scale), browserExecutable });
  process.stdout.write(f + " ");
}
