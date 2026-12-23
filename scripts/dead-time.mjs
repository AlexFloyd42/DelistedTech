#!/usr/bin/env node
// Finds "dead time": stretches where the narrator is speaking but the picture
// does not change (an animation has finished and the shot just holds).
// Build rule 10 in docs/style.md: no more than MAX seconds of narration
// without a new visual event. Media clips are exempt.
//
// Usage:
//   node scripts/dead-time.mjs <video.mp4> <vo.mp3> <cues.json> [maxSeconds=5] [thresholdPercent=0.8]
//
// How it works: see the visual-change note below (threshold in % of pixels). Narration comes
// from silencedetect on the padded voiceover. Clip scenes (ids starting "c")
// count as active. Exits 1 if any stretch is longer than maxSeconds.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [video, vo, cuesPath, maxArg, thrArg] = process.argv.slice(2);
if (!video || !vo || !cuesPath) {
  console.error("usage: node scripts/dead-time.mjs <video.mp4> <vo.mp3> <cues.json> [maxSeconds=5] [thresholdPercent=0.8]");
  process.exit(2);
}
const MAX = Number(maxArg ?? 5);
const THR = Number(thrArg ?? 0.8);

// Visual change, sampled at 10 fps on a 480x270 grey copy: the share of pixels
// whose brightness moves by more than 24 levels over 0.2 s. A slow push stays
// near 0.1-0.4 %; a line of text, a chip, a count or a cut goes above THR %.
const W = 480, H = 270, SIZE = W * H, RATE = 10, LAG = 2;
const raw = execFileSync("ffmpeg", ["-v", "error", "-i", video, "-an", "-vf", `fps=${RATE},scale=${W}:${H},format=gray`, "-f", "rawvideo", "-pix_fmt", "gray", "-"], { maxBuffer: 2 ** 31 });
const frames = Math.floor(raw.length / SIZE);
const change = new Array(frames).fill(0);
for (let i = LAG; i < frames; i++) {
  const a = (i - LAG) * SIZE, b = i * SIZE;
  let n = 0;
  for (let k = 0; k < SIZE; k++) if (Math.abs(raw[b + k] - raw[a + k]) > 24) n++;
  change[i] = (n / SIZE) * 100;
}
const silences = [];
let start = null;
const log = execFileSync("sh", ["-c", `ffmpeg -hide_banner -i "${vo}" -af silencedetect=n=-40dB:d=0.25 -f null - 2>&1`], { encoding: "utf8" });
for (const l of log.split("\n")) {
  let m = l.match(/silence_start: ([\d.]+)/);
  if (m) start = +m[1];
  m = l.match(/silence_end: ([\d.]+)/);
  if (m && start !== null) {
    silences.push([start, +m[1]]);
    start = null;
  }
}
const speaking = (t) => !silences.some(([a, b]) => t >= a && t <= b);

const cues = JSON.parse(fs.readFileSync(cuesPath, "utf8"));
const scenes = Object.entries(cues.scenes).sort((a, b) => a[1] - b[1]);
const sceneAt = (t) => {
  let id = null;
  for (const [k, v] of scenes) if (v <= t) id = k;
  return id;
};

const out = [];
let last = 0;
for (let i = 0; i <= frames; i++) {
  const t = i / RATE;
  const active = i === frames || change[i] > THR || sceneAt(t)?.startsWith("c");
  if (!active) continue;
  if (t - last > MAX) {
    let talk = 0;
    for (let x = last; x < t; x += 0.1) if (speaking(x)) talk += 0.1;
    if (talk > MAX * 0.6) out.push({ from: +last.toFixed(1), to: +t.toFixed(1), seconds: +(t - last).toFixed(1), talking: +talk.toFixed(1), shots: [...new Set([sceneAt(last + 0.05), sceneAt(t - 0.05)])] });
  }
  last = t;
}
const total = out.reduce((a, r) => a + r.seconds, 0);
console.log(`dead stretches over ${MAX}s while narrating: ${out.length} (${total.toFixed(0)} s)`);
for (const r of out) console.log(`${r.from}-${r.to}s  ${r.seconds}s  ${r.shots.join(",")}`);
process.exit(out.length ? 1 : 0);
