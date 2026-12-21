#!/usr/bin/env node
// Stand-in timings for a video whose voiceover does not exist yet: estimates each
// scene from its word count in script.md, in the same shape pad-gaps.mjs writes.
// pad-gaps.mjs later overwrites cues.json with the real times.
//
// Usage: node scripts/provisional-cues.mjs <slug> [--force]
// (--force overwrites a cues.json that is not marked provisional)

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const slug = process.argv[2];
if (!slug || slug.startsWith("--")) {
  console.error("Usage: node scripts/provisional-cues.mjs <slug> [--force]");
  process.exit(1);
}
const dir = `videos/${slug}`;
const cuesPath = `${dir}/cues.json`;
if (existsSync(cuesPath) && !JSON.parse(readFileSync(cuesPath, "utf8")).provisional && !process.argv.includes("--force")) {
  console.error(`${cuesPath} holds real timings (no "provisional" flag). Use --force to overwrite.`);
  process.exit(1);
}

const WPS = 2.5;
const NATURAL = 0.35;
const PARAGRAPH = 1;
const ACT = 2;
const CUT_AT = 0.5;
const TAIL = 0.4;

const scenesJson = JSON.parse(readFileSync(`${dir}/scenes.json`, "utf8"));
const media = JSON.parse(readFileSync(`${dir}/media.json`, "utf8")).items;

// script.md: [[act: id | label]] and [[scene: label | meta...]] followed by the narration
const script = readFileSync(`${dir}/script.md`, "utf8").split(/^## Media list/m)[0];
const parsed = [];
let act = null;
let newAct = false;
for (const line of script.split("\n")) {
  const a = line.match(/^\[\[act:\s*(\w+)/);
  const s = line.match(/^\[\[scene:\s*(.*)\]\]\s*$/);
  if (a) {
    act = a[1];
    newAct = true;
  } else if (s) {
    const parts = s[1].split("|").map((x) => x.trim());
    parsed.push({ label: parts[0], act, actStart: newAct, para: parts.includes("para"), clip: parts.find((p) => p.startsWith("clip:"))?.match(/c\d+/)[0], words: 0 });
    newAct = false;
  } else if (parsed.length && line.trim() && !line.startsWith("#") && !line.startsWith("[[")) {
    parsed[parsed.length - 1].words += line.trim().split(/\s+/).length;
  }
}
if (parsed.length !== scenesJson.length) {
  console.error(`script.md has ${parsed.length} scenes, scenes.json has ${scenesJson.length}.`);
  process.exit(1);
}

const scenes = {};
const speech = {};
const acts = {};
let end = 0; // end of the last narration
let pendingClip = null; // clip waiting for the break that follows it
parsed.forEach((p, i) => {
  const { id, template } = scenesJson[i];
  if (template === "MediaClip") {
    if (!p.clip || p.clip !== id) throw new Error(`Scene ${i + 1}: script clip ${p.clip} does not match scenes.json ${id}`);
    const item = media.find((m) => m.id === id);
    pendingClip = { id, seconds: Number(item.duration ?? item.seconds) };
    return;
  }
  if (p.clip) throw new Error(`Scene ${i + 1}: script has clip ${p.clip} but scenes.json ${id} is ${template}`);
  const gap = i === 0 ? 0 : p.actStart ? ACT : p.para || pendingClip ? PARAGRAPH : NATURAL;
  let cut = end + gap * CUT_AT;
  let start = end + gap;
  if (pendingClip) {
    scenes[pendingClip.id] = speech[pendingClip.id] = +cut.toFixed(2);
    cut += pendingClip.seconds;
    start += pendingClip.seconds;
    pendingClip = null;
  }
  scenes[id] = +cut.toFixed(2);
  speech[id] = +start.toFixed(2);
  if (p.actStart) acts[p.act] = scenes[id];
  end = start + p.words / WPS;
});

const total = +(end + TAIL).toFixed(2);
writeFileSync(cuesPath, JSON.stringify({ provisional: true, total, minGap: PARAGRAPH, scenes, speech, shifts: [], acts }, null, 2) + "\n");
console.log(`${parsed.length} scenes, ${parsed.reduce((n, p) => n + p.words, 0)} words, total ${total} s. Wrote ${cuesPath}`);

// Music plan from the same cues (no audio files needed), marked provisional too.
execFileSync("node", ["scripts/music-plan.mjs", slug], { stdio: "inherit" });
const musicPath = `${dir}/music.json`;
writeFileSync(musicPath, JSON.stringify({ provisional: true, ...JSON.parse(readFileSync(musicPath, "utf8")) }, null, 2) + "\n");
