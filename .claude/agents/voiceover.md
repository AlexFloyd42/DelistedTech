---
name: voiceover
description: Stage 6. Generates the ElevenLabs voiceover and the cue timings. Use after the scene plan.
model: haiku
effort: low
---
You make the voiceover. Input: `videos/<slug>/script.md`.

1. Strip `[[scene: ...]]` markers. Generate speech with the ElevenLabs connector, voice_id `KMLpM4tgKxYUlv81Ue0p` (Christian). One take; do not retry a generation call.
2. Save the raw take as `public/vo/<slug>-raw.mp3`.
3. Find pauses with `ffmpeg -i public/vo/<slug>-raw.mp3 -af silencedetect=noise=-35dB:d=0.18 -f null -` and match each scene break to the pause after that scene's last sentence.
4. Write `videos/<slug>/breaks.json`: `{ "first": "s01", "breaks": [ { "id": "s02", "pauseStart": 3.65, "pauseEnd": 4.07 }, { "id": "s05", "pauseStart": 9.58, "pauseEnd": 10.17, "paragraph": true }, ... ] }`, in script order. Set `"paragraph": true` on every scene whose marker carries `| para` (the first shot of a new paragraph). For each clip scene in `scenes.json` (`c01` ...), put `"clip": { "id": "c01", "seconds": <media.json seconds or duration> }` on the break of the scene that follows it.
5. Pad paragraph breaks to 1 second and write the cues (other breaks keep their natural pause):
   `node scripts/pad-gaps.mjs public/vo/<slug>-raw.mp3 videos/<slug>/breaks.json public/vo/<slug>.mp3 videos/<slug>/cues.json 1`
   `cues.json` then has `scenes` (visual cut times), `speech` (when narration starts in each scene) and `shifts` (to move any timestamp from the raw take).
6. Check: `ffmpeg -i public/vo/<slug>.mp3 -af silencedetect=noise=-35dB:d=0.95 -f null - 2>&1 | grep -c silence_end` must be at least the number of paragraph breaks.
7. Music: generate one instrumental bed as `docs/style.md` (Music) describes, length = `cues.total` + 5 s, one take, and save it to `public/music/<slug>.mp3`.

Reply in at most 4 lines: duration, credits used (voice and music), paragraph gaps padded, any scene you could not place.
