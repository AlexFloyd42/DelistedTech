# Delisted video pipeline

Remotion project for Delisted, a YouTube channel of 10-15 minute animated tech rise-and-fall stories. UK English in all written files.

## How to make a video

Run the main session on **Opus 5.5, effort medium** (`/model opus`, `/effort medium`). It only orchestrates: it calls one subagent per stage and reads the files they write, never the raw research or web pages.

| # | Stage | Subagent | Model | Effort | Writes |
|---|---|---|---|---|---|
| 1 | Idea pick | `idea-picker` | Haiku 5.5 | low | `videos/<slug>/brief.md` |
| 2 | Research | `researcher` | Sonnet 5.5 | medium | `research.md`, `claims.json` |
| 3 | Fact-check | `fact-checker` | Opus 5.5 | high | `facts.json` |
| 4 | Script | `scriptwriter` | Opus 5.5 | high | `script.md` |
| — | **Human: approve script** | | | | |
| 5 | Scene plan + media list | `scene-planner` | Opus 5.5 | medium | `scenes.json`, `media.json` |
| 5b | Shopping list | main session runs `node scripts/media-list.mjs <slug>` | — | — | `media.md`, drop folder |
| — | **Human: source clips and photos** into `/mnt/project-files/media/<slug>/` | | | | |
| 6 | Voiceover, paragraph and act gaps, cues, one music track per act | `voiceover` | Haiku 5.5 | low | `public/vo/<slug>.mp3`, `cues.json`, `music.json`, `public/music/<slug>-<act>.mp3` |
| 7 | Ingest media | main session runs `node scripts/ingest-media.mjs <slug>`, then `pad-gaps.mjs` again | — | — | `public/media/<slug>/`, updated `media.json` |
| 8a | Template scenes | `scene-coder` | Sonnet 5.5 | high | `src/videos/<slug>/` |
| 8b | Bespoke scenes | main session | Opus 5.5 | high (`/effort high`) | `src/videos/<slug>/` |
| 9 | Render + QA | `render-qa` | Sonnet 5.5 | low | `out/<slug>.mp4` |
| — | **Human: watch and approve** | | | | |
| 10 | Description | `describer` | Haiku 5.5 | low | `description.md` |

Stage 6 can run while Alex sources media; stage 8 builds with placeholders until stage 7 runs. Agent definitions are in `.claude/agents/` (`image-sourcer` is now only a fallback for Commons photos Alex asks Claude to find).

## Build rules (every video)

Full detail in `docs/style.md`; every stage agent reads it.

1. One talking point per shot. Split timelines into one shot per event (`TimelineBeat`).
2. Places, and only places, get a motion map (`MotionMap`).
3. Institutions and companies get a building (`Institution`: bank or office).
4. Dates get a calendar visual (`CalendarDate`).
5. People get a 2D avatar (`Avatar2D`).
6. About 1 second of silence between paragraphs; shots inside a paragraph keep their natural pauses (`scripts/pad-gaps.mjs`, paragraph breaks only).
7. No flicker: no strobes, shake or drifting 1 px lines.
8. Music follows the story curve: one instrumental track per act, crossfaded in the 2 s act breaks, about 18-20 dB below the voice (`MusicCurve`).
9. Real media where it beats a drawing: short credited clips (`MediaClip`, narration pauses) and photos (`PhotoShot`), sourced by Alex from the media list.
10. Every video follows the story curve: hook, origins, rise, peak, turn, fall, aftermath (`docs/style.md`, Story curve; `curve.json`, `ChapterMarks`).

## Rules that keep cost down

- **Files are the hand-off.** Each stage reads the previous stage's files and replies in a few lines. Do not paste file contents back into the main session.
- **One video per session.** Start a fresh session for each video and for each bespoke scene batch; long sessions re-read their whole history every turn.
- **Escalate, don't start high.** If a Sonnet stage fails twice on the same thing, re-run that stage on Opus (`model: opus` in the call). Use Fable 5.2 only for a scene Opus at high effort cannot get right.
- **Read narrowly.** For templates, read the props type, not the whole file. For renders, look at stills, not the video.
- **Keep the session start stable.** Don't edit this file or the agent files mid-video; changing them breaks the prompt cache for every later turn.

## Render in the cloud container

Remotion cannot download its own Chrome there. Add `--browser-executable=/usr/bin/google-chrome` to `remotion render` and `remotion still`.
