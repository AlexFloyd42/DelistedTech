#!/usr/bin/env node
// Plans, and levels, one music track per story-curve act.
//
// Usage: node scripts/music-plan.mjs <slug>
//
// Reads  videos/<slug>/curve.json  (acts in order: id, label, energy [start, end], music prompt;
//                                   endHold = seconds the end card holds after cues.total;
//                                   crossfade = seconds each hand-over takes)
//        videos/<slug>/cues.json   ("acts": start second of each act, from pad-gaps.mjs)
// Writes videos/<slug>/music.json  { crossfade, total, tracks: [ { act, label, src, rawSrc, start, end,
//                                    generateSeconds, energy, prompt, ready } ] }
//
// Each track is generated generateSeconds long: its act plus the crossfade on each side plus
// 2 s of tail, so the hand-overs never run out of music. Generate each prompt with the
// ElevenLabs connector (Eleven Music, instrumental), save it to public/<rawSrc>, then run this
// script again: it levels each raw track to -16 LUFS with one gain (so a building track keeps
// its build) into public/<src>, which the composition (MusicCurve) plays.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";

const TARGET_LUFS = -16;

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node scripts/music-plan.mjs <slug>");
  process.exit(1);
}
const dir = `videos/${slug}`;
const curve = JSON.parse(readFileSync(`${dir}/curve.json`, "utf8"));
const cues = JSON.parse(readFileSync(`${dir}/cues.json`, "utf8"));
if (!cues.acts) {
  console.error(`${dir}/cues.json has no "acts". Add "firstAct" and "act" breaks to breaks.json and re-run pad-gaps.mjs.`);
  process.exit(1);
}
const xf = Number(curve.crossfade ?? 2.5);
const total = +(cues.total + Number(curve.endHold ?? 0)).toFixed(2);

const integrated = (file) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" });
  const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  if (!m) throw new Error(`Could not measure loudness of ${file}`);
  return Number(m[1]);
};

const level = (raw, out) => {
  const gain = TARGET_LUFS - integrated(raw);
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:level=false`, "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", out]);
  if (r.status !== 0) throw new Error(`ffmpeg failed levelling ${raw}`);
  return gain;
};

const tracks = curve.acts.map((a, i) => {
  const start = cues.acts[a.id];
  if (start === undefined) {
    console.error(`Act "${a.id}" has no start in cues.json acts.`);
    process.exit(1);
  }
  const next = curve.acts[i + 1];
  const end = next ? cues.acts[next.id] : total;
  const src = `music/${slug}-${a.id}.mp3`;
  const rawSrc = `music/${slug}-${a.id}-raw.mp3`;
  let note = "MISSING raw";
  if (existsSync(`public/${rawSrc}`)) {
    if (!existsSync(`public/${src}`) || statSync(`public/${src}`).mtimeMs < statSync(`public/${rawSrc}`).mtimeMs) {
      note = `levelled ${level(`public/${rawSrc}`, `public/${src}`).toFixed(1)} dB`;
    } else note = "ready";
  }
  return {
    act: a.id,
    label: a.label,
    src,
    rawSrc,
    start,
    end,
    generateSeconds: Math.max(15, Math.ceil(end - start + 2 * xf + 2)),
    energy: a.energy,
    prompt: a.music,
    ready: existsSync(`public/${src}`),
    note,
  };
});

writeFileSync(`${dir}/music.json`, JSON.stringify({ crossfade: xf, total, tracks: tracks.map(({ note, ...t }) => t) }, null, 2) + "\n");
const secs = tracks.reduce((s, t) => s + t.generateSeconds, 0);
for (const t of tracks) console.log(`${t.act.padEnd(10)} ${t.start.toFixed(1).padStart(6)}-${t.end.toFixed(1).padStart(6)} s  generate ${t.generateSeconds} s  ${t.note.padEnd(16)} public/${t.rawSrc}`);
console.log(`${tracks.length} tracks, ${secs} s to generate (about ${Math.round(secs * 7.5)} Eleven Music credits). Wrote ${dir}/music.json`);
