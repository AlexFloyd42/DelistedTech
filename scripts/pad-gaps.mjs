#!/usr/bin/env node
// Lengthens the silence at paragraph breaks in a voiceover, keeps the natural
// pauses between shots inside a paragraph, then writes the new audio and the
// scene cue times.
//
// Usage:
//   node scripts/pad-gaps.mjs <in.mp3> <breaks.json> <out.mp3> <cues.json> [paragraphGapSeconds=1] [cutAt=0.5]
//
// breaks.json: every scene break in script order, each tied to the pause in
// <in.mp3> where the break falls (from ffmpeg silencedetect). Mark the breaks
// that start a new script paragraph with "paragraph": true:
//   { "first": "s01", "breaks": [ { "id": "s02", "pauseStart": 3.65, "pauseEnd": 4.07 },
//                                 { "id": "s05", "pauseStart": 9.58, "pauseEnd": 10.17, "paragraph": true }, ... ] }
//
// Paragraph breaks become at least paragraphGapSeconds of silence. Other breaks
// keep the take's own pause (a "minGap" on a break overrides this for that break).
//
// Story-curve acts: put "act": "<act id>" on the break where a new act begins
// (and "firstAct" at the top level). An act break is a paragraph break that
// becomes at least ACT_GAP (2 s) of silence, so the music can hand over to the
// next act's track in the breath. cues.json then gets "acts": { "<id>": seconds }.
//
// Real-media clips: put "clip": { "id": "c01", "seconds": 7.2 } on the break the
// clip sits in. The script inserts that much extra silence (plus a paragraph gap),
// and cues.json gets a scene "c01" that starts in the pause and lasts exactly
// "seconds", so the clip plays with its own audio and narration resumes after it.
// The scene's cue (the visual cut) is placed at cutAt × the gap, so the old shot
// settles and the new shot is on screen before its narration starts.
//
// cues.json written: { "total": seconds, "minGap": 1, "scenes": { "s01": 0, "s02": 10.7, ... },
//                      "speech": { "s01": 0, "s02": 11.7, ... }, "shifts": [ { "from": 9.8, "add": 1.64 }, ... ] }
// "speech" is when narration starts in each scene; animate key elements in by then.
// "shifts" maps any timestamp from the original take (for example a word timing):
//   new = original + add of the last entry whose from <= original (0 before the first).

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const [inMp3, breaksPath, outMp3, cuesPath, minGapArg, cutAtArg] = process.argv.slice(2);
if (!inMp3 || !breaksPath || !outMp3 || !cuesPath) {
  console.error("Usage: node scripts/pad-gaps.mjs <in.mp3> <breaks.json> <out.mp3> <cues.json> [paragraphGap=1] [cutAt=0.5]");
  process.exit(1);
}
const minGap = Number(minGapArg ?? 1);
const cutAt = Number(cutAtArg ?? 0.5);

const ACT_GAP = 2;
const { first, firstAct, breaks } = JSON.parse(readFileSync(breaksPath, "utf8"));
const duration = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", inMp3]).toString().trim(),
);

// Sanity checks: ordered, inside the file, non-negative pauses.
let prev = 0;
for (const b of breaks) {
  if (!(b.pauseStart >= prev && b.pauseEnd >= b.pauseStart && b.pauseEnd <= duration + 0.05)) {
    console.error(`Bad or out-of-order pause for ${b.id}: ${b.pauseStart}-${b.pauseEnd}`);
    process.exit(1);
  }
  prev = b.pauseEnd;
}

// Split each pause at its midpoint and insert the extra silence there.
const inputs = ["-i", inMp3];
const filters = [];
const labels = [];
const scenes = { [first]: 0 };
const speech = { [first]: 0 };
const acts = firstAct ? { [firstAct]: 0 } : {};
const shifts = []; // { from: original seconds, add: seconds } to move any original timestamp
let cursor = 0; // position in the source
let shift = 0; // seconds added so far

breaks.forEach((b, i) => {
  const gap = b.pauseEnd - b.pauseStart;
  const want = Math.max(b.minGap ?? (b.paragraph || b.clip || b.act ? minGap : 0), b.act ? ACT_GAP : 0);
  // A clip break also inserts the clip's own length of silence, so the clip plays with its own audio.
  const clipLen = b.clip ? Number(b.clip.seconds) : 0;
  const extra = Math.max(0, want - gap) + clipLen;
  const mid = (b.pauseStart + b.pauseEnd) / 2;

  filters.push(`[0:a]atrim=start=${cursor}:end=${mid},asetpts=PTS-STARTPTS[a${i}]`);
  labels.push(`[a${i}]`);
  if (extra > 0) {
    filters.push(`anullsrc=r=44100:cl=mono,atrim=duration=${extra.toFixed(3)}[z${i}]`);
    labels.push(`[z${i}]`);
  }

  const newStart = b.pauseStart + shift;
  const newGap = gap + extra - clipLen;
  if (b.clip) {
    // cut into the clip halfway through the lead-in pause, cut out of it the same distance before speech resumes
    scenes[b.clip.id] = +(newStart + newGap * cutAt).toFixed(2);
    scenes[b.id] = +(scenes[b.clip.id] + clipLen).toFixed(2);
    speech[b.clip.id] = scenes[b.clip.id];
  } else {
    scenes[b.id] = +(newStart + newGap * cutAt).toFixed(2);
  }
  if (b.act) acts[b.act] = scenes[b.id];
  shift += extra;
  shifts.push({ from: +mid.toFixed(3), add: +shift.toFixed(3) });
  speech[b.id] = +(b.pauseEnd + shift).toFixed(2);
  cursor = mid;
});

filters.push(`[0:a]atrim=start=${cursor},asetpts=PTS-STARTPTS[tail]`);
labels.push("[tail]");
// Resample everything to one format so concat accepts it.
const norm = labels.map((l, i) => `${l}aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono[n${i}]`);
const concat = `${labels.map((_, i) => `[n${i}]`).join("")}concat=n=${labels.length}:v=0:a=1[out]`;

execFileSync(
  "ffmpeg",
  ["-y", "-v", "error", ...inputs, "-filter_complex", [...filters, ...norm, concat].join(";"), "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", outMp3],
  { stdio: "inherit" },
);

const total = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", outMp3]).toString().trim(),
);
writeFileSync(cuesPath, JSON.stringify({ total: +total.toFixed(2), minGap, scenes, speech, shifts, ...(Object.keys(acts).length ? { acts } : {}) }, null, 2) + "\n");
console.log(`Padded ${breaks.filter((b) => b.paragraph || b.minGap || b.clip || b.act).length} of ${breaks.length} breaks, added ${shift.toFixed(2)} s. ${duration.toFixed(2)} s -> ${total.toFixed(2)} s. Cues: ${cuesPath}`);
