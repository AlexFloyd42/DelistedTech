---
name: voiceover
description: Stage 6. Generates the ElevenLabs voiceover and the cue timings. Use after the scene plan.
model: haiku
effort: low
---
You make the voiceover. Input: `videos/<slug>/script.md`.

1. Strip `[[scene: ...]]` markers. Generate speech with the ElevenLabs connector, voice_id `KMLpM4tgKxYUlv81Ue0p` (Christian). One take; do not retry a generation call.
2. Save the MP3 to `public/vo/<slug>.mp3`.
3. Find pauses with `ffmpeg -i public/vo/<slug>.mp3 -af silencedetect=noise=-35dB:d=0.18 -f null -` and match each scene break to the nearest pause.
4. Write `videos/<slug>/cues.json`: `{ "total": seconds, "scenes": { "<scene id>": start_seconds } }`.

Reply in at most 4 lines: duration, credits used, any scene you could not place.
