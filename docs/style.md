# Delisted build rules and house style

Every video follows these rules. They come from Alex (20 December 2026) and the Ledger style guide: https://claude.ai/artifact/2uxqEN8VMueTYEBVQhM3Zx

## Build rules (must follow)

1. **One talking point = one shot.** Never one long shot that carries several points. A timeline is split into one shot per event (`TimelineBeat`), not one rail that runs for a minute.
2. **Locations get a motion map.** Whenever the narration names a place (country, city, HQ, factory), that shot uses `MotionMap`: an animated map that zooms or pans to the place, with a pin and label.
3. **Dates get a calendar.** Whenever the narration gives a date or year as a key fact, that shot uses `CalendarDate`: a calendar page or year flip landing on the date.
4. **People get a 2D avatar.** Whenever the narration names a person, that shot uses `Avatar2D`: a flat illustrated avatar with name and role. Avatars are drawn in the house style, not AI faces of real people. A credited Commons photo may appear as a secondary element only.
5. **At least 2 seconds of silence between talking points.** `scripts/pad-gaps.mjs` pads every scene break in the voiceover to 2.0 s or more. The visual cut sits halfway through the gap, so the old shot settles and the new shot is on screen about 1 s before its narration starts.

When one line names a place, a date and a person, split it into separate scenes, or pick the one the line is about and show the others as labels.

## Pacing that follows from the rules

- A scene is one talking point: 1 to 3 sentences, about 6 to 15 seconds of speech, plus the 2 s gap.
- A 12-13 minute video is about 60-70 scenes and about 1,650 words (around 11 minutes of speech plus about 2.2 minutes of gaps).
- Every shot keeps moving inside itself (slow 3-6% push, parallax, staggered element entries), because shots now last longer than the 4-5 s in the original style guide.

## Template map

| Narration contains | Template | Notes |
| --- | --- | --- |
| A place | `MotionMap` | Natural Earth data; zoom world → country → city; amber pin |
| A date or year | `CalendarDate` | Calendar page, month grid or year flip; date in IBM Plex Mono |
| A person | `Avatar2D` | Flat avatar, name in Archivo, role in Inter |
| A sequence of events | `TimelineBeat` × n | One event per shot; a small progress rail shows where we are |
| A number | `KineticNumber` | Counts up to the spoken value |
| A trend or share | `BarLineChart` | Axes, then data, then label |
| A product | `PhotoCard` or `LineUp` | Credited Commons image |
| A quote | `QuoteCard` | Avatar2D of the speaker beside it |

Templates live in `src/templates/`. If a template in this table does not exist yet, the scene planner marks the scene `"bespoke": true` with `"note": "template missing: <Name>"`, and the main session builds the template once in `src/templates/` so every later video can reuse it.

## House style (short)

- Palette: Ink #12161C (background), Slate #2A313B, Paper #E9E4DA, Signal amber #E8A33D (the subject), Verdigris #3C9A8F (money, growth), Brick #C2523C (danger, loss), Fog #7C8590.
- Type: Archivo (headings, place names), Inter (labels), IBM Plex Mono (dates, numbers).
- 2D and 2.5D only: flat shapes with one soft shadow, parallax layers, 3% grain and a soft vignette.
- No more than seven words on screen at once outside quotes.

## Description rule

Credit only third-party media (title, author, licence, link). Never mention Claude, Anthropic or ElevenLabs.
