# Delisted build rules and house style

Every video follows these rules. They come from Alex (20 December 2026, updated the same evening) and the Ledger style guide: https://claude.ai/artifact/2uxqEN8VMueTYEBVQhM3Zx

## Build rules (must follow)

1. **One talking point = one shot.** Never one long shot that carries several points. A timeline is split into one shot per event (`TimelineBeat`), not one rail that runs for a minute.
2. **Locations get a motion map, and only locations.** When the narration is about a place (country, city, region), that shot uses `MotionMap`: an animated map that zooms or pans to the place, with a pin and label. Never use a map for a company or institution, even one named after a place.
2a. **Institutions and companies get a building.** When the narration names an institution or company (Wall Street, a bank, a regulator, Research In Motion), that shot uses `Institution`: `kind: "bank"` for banks, exchanges and Wall Street (columns plus a ticker board), `kind: "office"` for companies (an office tower whose windows light up). If a line names both a place and a company, split it at the natural pause into a map shot and a building shot.
3. **Dates get a calendar.** Whenever the narration gives a date or year as a key fact, that shot uses `CalendarDate`: a calendar page or year flip landing on the date.
4. **People get a 2D avatar.** Whenever the narration names a person, that shot uses `Avatar2D`: a flat illustrated avatar with name and role. Avatars are drawn in the house style, not AI faces of real people. A credited Commons photo may appear as a secondary element only.
5. **About 1 second of silence between paragraphs; natural pauses inside a paragraph.** `scripts/pad-gaps.mjs` pads only breaks marked `"paragraph": true` to 1.0 s or more. Shots that split one paragraph keep the take's own pause. The visual cut sits halfway through the gap.
6. **No flicker.** No strobing or frame-alternating effects (no `frame % n` toggles), no screen shake, no 1 px lines that drift by sub-pixels (keep background grids static), and map strokes at least 1.5 px. Fades and eased moves only. Anything that stays on screen across cuts (the `TimelineRail` progress bar) is rendered once in its own Sequence above the shots, never inside each shot. At a cut the outgoing shot stays opaque and the incoming shot fades in on top, so shared elements never dip.
7. **Ambient music under every video.** One instrumental bed per video that suits its mood (see Music below), mixed about 18-20 dB under the narration (Remotion volume about 0.13), faded in over 1.5 s and out over the last 1.6 s, lifted slightly on the end card.

When one line names a place, a date and a person, split it into separate scenes, or pick the one the line is about and show the others as labels.

8. **Use real media where it beats a drawing.** Real footage and photos go in where the real thing matters: an iconic moment (a keynote reveal, an advert, a news report), someone saying it on camera, or the actual product, person or building. See Real media below.

## Real media (clips and photos)

- **Who sources it:** Alex. The scene planner writes `videos/<slug>/media.json`; `node scripts/media-list.mjs <slug>` turns it into a shopping list (`media.md`, also copied to the drop folder `/mnt/project-files/media/<slug>/MEDIA-NEEDED.md`). Alex drops files named by id (`c01.mp4`, `i01.jpg`) and gives the credit and link for each.
- **Ingest:** `node scripts/ingest-media.mjs <slug>` trims clips (start/end), normalises them (1920x1080, 30 fps, -20 LUFS), converts photos, marks them ready and resizes clip slots in `breaks.json`. Then re-run `pad-gaps.mjs`. Anything missing renders as a labelled placeholder.
- **How much:** roughly one clip every 2-3 minutes and a photo wherever the real object, person or place is the point. Clips 5-10 s each, never more than about 10% of runtime: short, credited, and talked around keeps the use transformative and lowers Content ID risk.
- **Clips:** `MediaClip`, framed on the ink ground with caption and "Source:" credit. Narration pauses: the clip sits in its own slot (`"clip": { "id", "seconds" }` on its break in `breaks.json`), plays its own audio, and the music ducks under it.
- **Photos:** `PhotoShot` (full-bleed with a slow push, or a framed print) or `PhotoCard` beside a calendar or label, always with a "Photo:" credit. A real photo of a person can replace their `Avatar2D` shot; draw the avatar only when no usable photo exists.
- **Credits:** every item's credit and link go in `media.json` and from there into the description.

## Pacing that follows from the rules

- A scene is one talking point: usually 1 to 3 sentences. A paragraph can span several short shots.
- A 12-13 minute video is about 1,800 words in 80-100 shots and 25-35 paragraphs (about 12 minutes of speech plus about 0.5 minutes of paragraph gaps).
- Every shot keeps moving inside itself (slow 3-6% push, parallax, staggered element entries), because shots now last longer than the 4-5 s in the original style guide.

## Template map

| Narration contains | Template | Notes |
| --- | --- | --- |
| A place | `MotionMap` | Natural Earth data; zoom world → country → city; amber pin. Places only |
| An institution or company | `Institution` | `bank` for banks, exchanges, Wall Street; `office` for companies |
| A date or year | `CalendarDate` | Calendar page, month grid or year flip; date in IBM Plex Mono |
| A person | `Avatar2D` | Flat avatar, name in Archivo, role in Inter |
| A sequence of events | one shot per event + `TimelineRail` | One event per shot; one persistent `TimelineRail` spans the run of shots |
| A number | `KineticNumber` | Counts up to the spoken value |
| A trend or share | `BarLineChart` | Axes, then data, then label |
| A product | `PhotoCard`, `PhotoShot` or `LineUp` | Real photo from media.json when supplied |
| An iconic real moment (keynote, advert, interview, news) | `MediaClip` | 5-10 s, own audio, narration pauses |
| A real photo of a person, place or thing | `PhotoShot` | Full-bleed or framed print, credited |
| A quote | `QuoteCard` | Avatar2D of the speaker beside it |

Templates live in `src/templates/`. If a template in this table does not exist yet, the scene planner marks the scene `"bespoke": true` with `"note": "template missing: <Name>"`, and the main session builds the template once in `src/templates/` so every later video can reuse it.

## House style (short)

- Palette: Ink #12161C (background), Slate #2A313B, Paper #E9E4DA, Signal amber #E8A33D (the subject), Verdigris #3C9A8F (money, growth), Brick #C2523C (danger, loss), Fog #7C8590.
- Type: Archivo (headings, place names), Inter (labels), IBM Plex Mono (dates, numbers).
- 2D and 2.5D only: flat shapes with one soft shadow, parallax layers, 3% grain and a soft vignette.
- No more than seven words on screen at once outside quotes.

## Music

- Generate one instrumental bed per video with the ElevenLabs connector (`creative_generate_in_flow`, node_type `music`, model `eleven_music_v2_5`, `instrumental: true`, `duration_seconds` = video length + 5 s, up to the model's limit; loop or chain beds for longer videos). Prompt the sound, not the story: genre, mood, instruments, tempo and how energy evolves. Default: slow ambient documentary underscore, soft synth pads, muted piano pulse, light ticking percussion, no vocals.
- Save to `public/music/<slug>.mp3`. Cost measured 20 December 2026: 675 credits for 90 s (about 7.5 credits a second).
- Licence: commercial online use of Eleven Music needs a paid plan; Starter is "individual use" and excludes "streaming distribution", so move to Creator or above before monetising, or swap in a YouTube Audio Library track (free, cleared for monetised YouTube; credit it if the track asks).

## Description rule

Credit only third-party media (title, author, licence, link). Never mention Claude, Anthropic or ElevenLabs.
