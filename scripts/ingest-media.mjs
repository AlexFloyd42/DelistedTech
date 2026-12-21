#!/usr/bin/env node
// Takes the clips and photos Alex has sourced for a video, trims and normalises
// them, and marks them ready so the composition uses them instead of placeholders.
//
// Usage:
//   node scripts/ingest-media.mjs <slug> [dropFolder]
//
// Reads videos/<slug>/media.json (written by the scene planner). For each item it
// looks in the drop folder (default /mnt/project-files/media/<slug>/) for a file
// named after the item id, any extension (c01.mp4, c01.mov, i01.jpg, i01.png ...).
//
// Clips: cut from "start" to "end" (seconds or "mm:ss", either may be omitted;
// without "end" it takes "seconds" from "start"), scaled to fit 1920x1080 at 30 fps,
// H.264 + AAC, loudness-normalised to -20 LUFS, with 0.2 s audio fades.
// Photos: converted to JPEG, at most 2400 px wide.
//
// Output goes to public/media/<slug>/<id>.mp4|jpg, and the item gets
// "ready": true, "src" and (for clips) the measured "duration". Then re-run
// scripts/pad-gaps.mjs so the clip's slot in the voiceover matches "duration".

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [slug, dropArg] = process.argv.slice(2);
if (!slug) {
  console.error("Usage: node scripts/ingest-media.mjs <slug> [dropFolder]");
  process.exit(1);
}
const listPath = `videos/${slug}/media.json`;
const media = JSON.parse(readFileSync(listPath, "utf8"));
const drop = dropArg ?? media.dropFolder ?? `/mnt/project-files/media/${slug}/`;
const outDir = `public/media/${slug}`;
mkdirSync(outDir, { recursive: true });

const secs = (v) => {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v === "number") return v;
  const parts = String(v).split(":").map(Number);
  return parts.reduce((acc, p) => acc * 60 + p, 0);
};
const probe = (f) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

const files = existsSync(drop) ? readdirSync(drop) : [];
let done = 0;
const missing = [];

for (const item of media.items) {
  const found = files.find((f) => f.toLowerCase().startsWith(item.id.toLowerCase() + "."));
  if (!found) {
    missing.push(item.id);
    continue;
  }
  const input = join(drop, found);
  if (item.type === "clip") {
    const start = secs(item.start) ?? 0;
    const end = secs(item.end);
    const len = end !== undefined ? end - start : Math.min(item.seconds ?? 8, probe(input) - start);
    const out = `${outDir}/${item.id}.mp4`;
    const fadeOut = Math.max(0, len - 0.2).toFixed(2);
    execFileSync(
      "ffmpeg",
      [
        "-y", "-v", "error", "-ss", String(start), "-i", input, "-t", len.toFixed(3),
        "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x12161C,fps=30,format=yuv420p",
        "-af", `loudnorm=I=-20:TP=-2:LRA=11,afade=t=in:d=0.2,afade=t=out:st=${fadeOut}:d=0.2`,
        "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out,
      ],
      { stdio: "inherit" },
    );
    item.duration = +probe(out).toFixed(2);
    item.src = `media/${slug}/${item.id}.mp4`;
  } else {
    const out = `${outDir}/${item.id}.jpg`;
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", input, "-vf", "scale='min(2400,iw)':-2", "-q:v", "3", "-frames:v", "1", out], { stdio: "inherit" });
    item.src = `media/${slug}/${item.id}.jpg`;
  }
  item.ready = true;
  done++;
}

writeFileSync(listPath, JSON.stringify(media, null, 2) + "\n");

// Keep the clip slots in breaks.json the same length as the clips, so pad-gaps makes the right room.
const breaksPath = `videos/${slug}/breaks.json`;
if (existsSync(breaksPath)) {
  const br = JSON.parse(readFileSync(breaksPath, "utf8"));
  let changed = 0;
  for (const b of br.breaks) {
    const item = b.clip && media.items.find((i) => i.id === b.clip.id && i.duration);
    if (item && b.clip.seconds !== item.duration) {
      b.clip.seconds = item.duration;
      changed++;
    }
  }
  if (changed) {
    writeFileSync(breaksPath, JSON.stringify(br, null, 2) + "\n");
    console.log(`Updated ${changed} clip slot(s) in ${breaksPath}: re-run scripts/pad-gaps.mjs before rendering.`);
  }
}
console.log(`Ingested ${done} of ${media.items.length} items into ${outDir}.`);
if (missing.length) console.log(`Still needed (placeholders stay in the video): ${missing.join(", ")}`);
const noCredit = media.items.filter((i) => i.ready && !i.credit);
if (noCredit.length) console.log(`Add a "credit" to: ${noCredit.map((i) => i.id).join(", ")} (needed for captions and the description).`);
