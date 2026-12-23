#!/usr/bin/env node
// Finds the natural pauses inside each shot, so templates can land a new
// visual beat on each one (build rule 9b in docs/style.md: no visual dead time).
//
// Usage:
//   node scripts/beats.mjs <vo.mp3> <cues.json> <out.json> [noiseDb=-35] [minPause=0.14]
//
// Runs ffmpeg silencedetect on the padded voiceover (a little more sensitive
// than dead-time.mjs, so clause breaks count too), then keeps every pause that
// falls inside a shot, at least 1 s from the shot's start and end. Pauses less
// than 0.6 s apart are merged into one.
// Writes { "<shotId>": [shot-relative seconds of each pause's midpoint], ... }.
// Media clip shots (ids starting "c") get no beats.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [vo, cuesPath, outPath, dbArg, minArg] = process.argv.slice(2);
if (!vo || !cuesPath || !outPath) {
  console.error("usage: node scripts/beats.mjs <vo.mp3> <cues.json> <out.json> [noiseDb=-35] [minPause=0.14]");
  process.exit(2);
}
const DB = Number(dbArg ?? -35);
const MIN = Number(minArg ?? 0.14);
const EDGE = 1;

const log = execFileSync("sh", ["-c", `ffmpeg -hide_banner -i "${vo}" -af silencedetect=n=${DB}dB:d=${MIN} -f null - 2>&1`], { encoding: "utf8" });
const silences = [];
let start = null;
for (const l of log.split("\n")) {
  let m = l.match(/silence_start: ([\d.]+)/);
  if (m) start = +m[1];
  m = l.match(/silence_end: ([\d.]+)/);
  if (m && start !== null) {
    silences.push([start, +m[1]]);
    start = null;
  }
}

const cues = JSON.parse(fs.readFileSync(cuesPath, "utf8"));
const scenes = Object.entries(cues.scenes).sort((a, b) => a[1] - b[1]);
const out = {};
scenes.forEach(([id, from], i) => {
  const to = i < scenes.length - 1 ? scenes[i + 1][1] : cues.total;
  if (id.startsWith("c")) return;
  const list = silences
    .map(([a, b]) => (a + b) / 2)
    .filter((t) => t > from + EDGE && t < to - EDGE)
    .map((t) => +(t - from).toFixed(2))
    .filter((t, k, a) => k === 0 || t - a[k - 1] >= 0.6);
  out[id] = list;
});
fs.writeFileSync(outPath, JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"').replace(/^\{/, "{\n").replace(/\}$/, "\n}\n"));
console.log(`beats: ${Object.values(out).reduce((a, l) => a + l.length, 0)} pauses in ${Object.keys(out).length} shots -> ${outPath}`);
