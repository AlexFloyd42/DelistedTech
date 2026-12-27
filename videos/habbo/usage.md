# Usage per stage: habbo (one continuous run, single Opus 5.6 session, no subagents)

| Stage | Where it ran | ElevenLabs credits | Notes |
|---|---|---|---|
| Research, facts, script | main session | 0 | 7 acts, 78 shots, about 1,550 words, one round, no script sign-off (Alex asked for one run) |
| Voiceover | Eleven v4, Christian | 4,377 | one take per act, 606.8 s after padding |
| Music | Eleven Music v2.5 | 4,980 | 7 tracks, one per act |
| Shots | main session | 0 | new pixel-art engine (`src/pixel`), `PointMap`, 60+ drawn scenes |
| Render + QA | cloud container, 4 cores | 0 | four frame ranges in parallel, one browser tab each (`--concurrency=1`), then joined |

ElevenLabs account: 27,494 credits before, 36,882 after, so 9,388 used (12% of the Starter month's 77,020; about $1.88 at $0.20 per 1,000).
Claude tokens are not shown to a cloud session, so they are not logged here.

## Render and QA

- Picture: 9 min 46 s for 18,301 frames (four ranges in parallel). Sound: about 8 min as a separate WAV. The picture was rendered twice, plus a 389-frame patch for one shot.
- Final file: 10 min 10 s, 1920x1080, 30 fps, -14.2 LUFS, true peak -1.1 dBFS.
- Dead time (`dead-time.mjs`, 5 s): six stretches fixed. Two flags remain, s57 (map) and s71 (line chart). Frame-by-frame, both add something every few seconds, but in shapes too thin for the 0.8% threshold.
- Flicker: single-frame reversal check. One real fault fixed (s40, calendar pages flipping about seven times a second); the rest were moving objects.
