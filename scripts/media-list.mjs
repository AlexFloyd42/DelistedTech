#!/usr/bin/env node
// Writes the media shopping list Alex works from: videos/<slug>/media.md,
// and a copy in the shared project folder next to the drop folder.
//
// Usage: node scripts/media-list.mjs <slug>

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node scripts/media-list.mjs <slug>");
  process.exit(1);
}
const media = JSON.parse(readFileSync(`videos/${slug}/media.json`, "utf8"));
const drop = media.dropFolder ?? `/mnt/project-files/media/${slug}/`;
const clips = media.items.filter((i) => i.type === "clip");
const images = media.items.filter((i) => i.type !== "clip");

const row = (i) =>
  `| ${i.ready ? "✅" : "⬜"} | **${i.id}** | ${i.what} | ${i.scene} | ${i.find}${i.type === "clip" ? ` · about **${i.seconds} s**` : ""} | ${i.source} |`;

const md = `# Media to source: ${slug}

Save each file in **\`${drop}\`** named by its id (\`c01.mp4\`, \`i01.jpg\`; any common format is fine).
For clips, a longer file is fine: put the start and end time (mm:ss) in the "start"/"end" of that item in \`videos/${slug}/media.json\`, or tell me in the thread.
For every item, tell me the **credit** (who made it, licence if known) and the **link** you got it from.

## Clips (${clips.length})

| | id | What | Where it goes | What to find | Suggested source |
|---|---|---|---|---|---|
${clips.map(row).join("\n")}

## Photos (${images.length})

| | id | What | Where it goes | What to find | Suggested source |
|---|---|---|---|---|---|
${images.map(row).join("\n")}

Keep clips short (5-10 s): it keeps the use transformative and cuts Content ID risk. Anything not supplied stays as a labelled placeholder, so the video still renders.
`;
writeFileSync(`videos/${slug}/media.md`, md);
mkdirSync(drop, { recursive: true });
writeFileSync(`${drop}MEDIA-NEEDED.md`, md);
console.log(`Wrote videos/${slug}/media.md and ${drop}MEDIA-NEEDED.md`);
