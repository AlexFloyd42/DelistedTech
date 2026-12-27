# Delisted build rules and house style

Every video follows these rules. They come from Alex (20 December 2026, updated the same evening) and the Ledger style guide: https://claude.ai/artifact/2uxqEN8VMueTYEBVQhM3Zx

## Build rules (must follow)

1. **One talking point = one shot.** Never one long shot that carries several points. A timeline is split into one shot per event (`TimelineBeat`), not one rail that runs for a minute.
2. **Locations get a motion map, and only locations.** When the narration is about a place (country, city, region), that shot uses `MotionMap`: an animated map that zooms or pans to the place, with a pin and label. Never use a map for a company or institution, even one named after a place.
2a. **Institutions and companies get the visual that best fits what they do.** Pick the most specific scene, not a generic building: a phone carrier gets a cell tower, a stock exchange a trading board, a manufacturer a factory line, a court case a courtroom, a regulator a ruling being stamped, a newspaper story a front page, a deal an acquisition merge. Fall back to `Institution` (`kind: "bank"` for banks, `kind: "office"` for a company's headquarters) only when nothing more specific fits, and never use the same building for the same company twice in one video. If a line names both a place and a company, split it at the natural pause into a map shot and a company shot.
3. **Dates get a calendar.** Whenever the narration gives a date or year as a key fact, that shot uses `CalendarDate`: a calendar page or year flip landing on the date.
4. **People get a 2D avatar, and the avatar always comes first.** The first time the video introduces a person (the hook included), that shot is their `Avatar2D`: a flat illustrated avatar with name and role, drawn in the house style, never an AI face of a real person. No photos of people at all (Alex, 23 Dec 2026): the avatar is the person throughout.
5. **About 1 second of silence between paragraphs; natural pauses inside a paragraph.** `scripts/pad-gaps.mjs` pads only breaks marked `"paragraph": true` to 1.0 s or more. Shots that split one paragraph keep the take's own pause. The visual cut sits halfway through the gap.
6. **No flicker.** No strobing or frame-alternating effects (no `frame % n` toggles), no screen shake, no 1 px lines that drift by sub-pixels (keep background grids static), and map strokes at least 1.5 px. Fades and eased moves only. Anything that stays on screen across cuts (the `TimelineRail` progress bar) is rendered once in its own Sequence above the shots, never inside each shot. At a cut the outgoing shot stays opaque and the incoming shot fades in on top, so shared elements never dip.
7. **Music follows the story curve.** One instrumental track per act, not one bed under everything (see Story curve and Music below). Mixed about 18-20 dB under the narration (Remotion volume about 0.13, nudged ±2 dB by the act's energy), handed over with a 2.5 s equal-power crossfade in the act break, faded in over 1.5 s and out over the last 1.6 s, lifted slightly on the end card.

When one line names a place, a date and a person, split it into separate scenes, or pick the one the line is about and show the others as labels.

8. **Real media means video clips only (Alex, 23 Dec 2026).** Clips go in where the real moment matters: a keynote reveal, an advert, a news report, someone saying it on camera. No stock or press photos anywhere. Every still visual is drawn: people as `Avatar2D`, products and hardware as like-for-like 2D models (`DeviceModel`), researched from reference photos of the real thing (photos may be used as drawing reference only, never shown). See Real media below.

8a. **No zoom loops (Alex, 23 Dec 2026).** Don't use camera zoom in/out as a default beat. A zoom is allowed only where it reveals something (for example onto a point on a chart), and never as a repeated in-out pattern. Beats are new elements, draws, counts, swaps and moves of the content itself.

9a. **Keep the visuals varied (Alex, 22 Dec 2026).** Don't fall into a loop of calendar, map, photo and building. No template may carry more than about 12% of the shots (about 10 in a 90-shot video), the same template never runs in two shots back to back outside a `TimelineBeat` run, and no run of three templates repeats in the same order. Every act needs at least one scene built for that story (a product demo on an animated device, a courtroom, a newsroom, a network failing), not just a template with new labels. Each video should add at least two new reusable templates to `src/templates/`. When a beat is about how something worked or felt (messaging, a lawsuit, an outage), animate the thing itself rather than a date or a building.

9b. **No visual dead time (Alex, 22 Dec 2026).** While the narrator is speaking, the picture must keep changing: almost every sentence gets its own animation beat, and no more than about 4-5 seconds of narration may pass with the same finished picture on screen (a held photo, a finished animation, static text). Media clips are exempt; the rule resumes when the clip ends. Long shots get timed beats at the natural pauses in the narration (a new element, a re-frame onto a detail, a callout, a count, a second visual for the second sentence), not just a slow push. Check every render with `node scripts/dead-time.mjs <video> <vo.mp3> <cues.json> 5`, which lists every stretch over the limit and exits non-zero if any remain. How: `node scripts/beats.mjs <vo.mp3> <cues.json> videos/<slug>/beats.json` lists the natural pauses inside each shot; each shot's `props.beats` in `scenes.json` is a list in narration order (`at` seconds or `pause` index, else the planner fills the longest still stretch). An entry can carry a native step of the shot's template (`detail` re-frame on a PhotoShot, `step` fact/spotlight/speech bubble on an Avatar2D, `note` on a CalendarDate, `number` on a KineticNumber, `line` on a KineticText or QuoteCard) and/or a generic move from `src/components/beats.tsx` (`focus`/`zoom` camera re-frame, `chip` key fact, `highlight`, `insert` of a second template for the next sentence). Small text fading in does not register as change; a beat needs something big to move (a re-frame, an element entering fast, a new visual).

9c. **Show, don't write (Alex, 23 Dec 2026).** No shot may be only text or only a number: "it's a video, not an article". Every quantity is an animated visual metaphor (a number of users becomes a growing swarm of people icons; money becomes stacks or bags of cash that grow or shrink; a share becomes a grid of icons lighting up), every statement gets a scene that shows it, and every quote gets its speaker on screen. Numbers and words appear only as short labels on the visual. The hook opens on a captivating animation from the very first second, never on a bare counter or title, because Shorts viewers decide in about 5 seconds.

9. **Every video follows the story curve.** The script, the pacing, the visuals and the music all follow the company's rise and fall in acts (see Story curve below).

## Story curve (Alex, 21 December 2026)

Every video is told as a curve: the intro gives the whole story in miniature, then the curve drops and starts again from the beginning, climbs to the peak, turns, and falls. Each act has its own music track, so the soundtrack rises and falls with the story.

| Act | Share of runtime (12.5 min) | Energy (start → end) | What the script does | Music |
| --- | --- | --- | --- | --- |
| `hook` | at most 30 s (Alex, 21 and 23 Dec 2026) | high, flat (0.85) | Peak, then low point, then question: the peak success told quickly in hard numbers (value, share, who used it), then "N years later" the low point in the same terms (value, share near zero), then the question ("So how did ... ?"). Never a preview of the acts or other periods; it must work alone as a Short. About 55-75 words. | Confident, polished opener; ends on a held chord |
| `origins` | 10-15% | low, rising (0.25 → 0.45) | The curve drops and starts again: founders, the place, the first product | Sparse and curious: solo piano or plucks, light pulse |
| `rise` | 15-20% | rising (0.45 → 0.85) | Breakthroughs, growth, milestones (dated `TimelineBeat` run) | Building: percussion and strings join, optimistic |
| `peak` | 8-12% | top (0.9 → 0.95) | The high point in numbers: value, share, famous users | Full and triumphant, but steady |
| `turn` | 15-20% | high, slipping (0.9 → 0.6) | The conflict: a competitor, a scandal, a bad bet, denial. Usually where the key clip sits | Tense: low ostinato, ticking percussion, minor key |
| `fall` | 15-20% | falling (0.55 → 0.15) | The numbers fall, the layoffs, the sale or shutdown | Melancholic and thinning out |
| `aftermath` | 5-10% | low (0.15), or rising again for a comeback | Where it is now, what it left behind, the closing line | Quiet resolve (or a lift if there is a comeback) |

- Acts can merge in short videos (the 60 s demos use `hook`, `rise`, `turn`, `fall`) and `aftermath` can rise again for a comeback story; the order never changes.
- Every act break is a paragraph break and gets a 2 s breath (`"act"` on the break in `breaks.json`, padded by `pad-gaps.mjs`), where the music hands over.
- Visuals follow the curve too: amber and verdigris lead in `origins` to `peak`, brick takes over from `turn`; shots get longer and calmer in `fall`. A `ChapterMark` (the story curve with the current act lit, plus "Part n" and the act's label) shows for 3.6 s at each act break, and the act labels become the YouTube chapters.
- Files: the script marks acts with `[[act: <id> | <label>]]`; the scene planner writes `videos/<slug>/curve.json` (`acts`: id, label, energy `[start, end]`, music prompt; `endHold`, `crossfade`); `node scripts/music-plan.mjs <slug>` turns it and `cues.json` into `music.json` (one track per act with times and generation length); the composition plays it with `MusicCurve` and `ChapterMarks`.

## Real media (clips and photos)

- **Who sources it:** Alex. The scene planner writes `videos/<slug>/media.json`; `node scripts/media-list.mjs <slug>` turns it into a shopping list (`media.md`, also copied to the drop folder `/mnt/project-files/media/<slug>/MEDIA-NEEDED.md`). Alex drops files named by id (`c01.mp4`, `i01.jpg`) and gives the credit and link for each.
- **Ingest:** `node scripts/ingest-media.mjs <slug>` trims clips (start/end), normalises them (1920x1080, 30 fps, -20 LUFS), converts photos, marks them ready and resizes clip slots in `breaks.json`. Then re-run `pad-gaps.mjs`. Anything missing renders as a labelled placeholder.
- **How much:** roughly one clip every 2-3 minutes. Clips 5-10 s each, never more than about 10% of runtime: short, credited, and talked around keeps the use transformative and lowers Content ID risk.
- **Clips:** `MediaClip`, framed on the ink ground with caption and "Source:" credit. Narration pauses: the clip sits in its own slot (`"clip": { "id", "seconds" }` on its break in `breaks.json`), plays its own audio, and the music ducks under it.
- **Photos:** none in the video (Alex, 23 Dec 2026). Alex may supply photos of products as drawing reference for `DeviceModel`; they are never shown and need no credit.
- **Credits:** every item's credit and link go in `media.json` and from there into the description.

## Pacing that follows from the rules

- A scene is one talking point: usually 1 to 3 sentences. A paragraph can span several short shots.
- A 12-13 minute video is about 1,800 words in 80-100 shots and 25-35 paragraphs (about 12 minutes of speech plus about 0.5 minutes of paragraph gaps).
- Every shot keeps moving inside itself (slow 3-6% push, parallax, staggered element entries), because shots now last longer than the 4-5 s in the original style guide.

## Template map

| Narration contains | Template | Notes |
| --- | --- | --- |
| A place | `MotionMap` | Natural Earth data; zoom world → country → city; amber pin. Places only |
| Several places at once, or people moving between places | `PointMap` | One still map; pins land one by one, optional flows of people along arcs to a hub |
| A room, hotel, shop, crowd or virtual world | `PixelStage` + `src/pixel/` | Original isometric pixel art drawn in code: rooms, towers, furniture, guests who walk, chat and carry things. Shots in `src/videos/habbo/scenes/` are the examples |
| A phone carrier or network operator | `CellTower` | Mast with signal rings; name and caption |
| A stock exchange or share price | `StockBoard` | Trading board, the company's ticker highlighted |
| A court case or lawsuit | `Courtroom` | Interior: judge, claimant, defendant, jury, public gallery |
| A regulator ruling or settlement | `RulingStamp` | Document with the key line, stamped |
| A news story | `Headline` | Newspaper front page spins in |
| A manufacturer or factory | `Factory` | Production line with products moving |
| An acquisition or sale | `Acquisition` | Two blocks merge or split, price tag |
| How a product worked (messaging, email, apps) | `DeviceScreen` | Animated phone with live screen content, e.g. a chat |
| A network or service outage | `NetworkOutage` | Nodes and links failing region by region |
| An institution or company (fallback) | `Institution` | `bank` for banks, `office` for a company HQ; only when nothing above fits |
| A date or year | `CalendarDate` | Calendar page, month grid or year flip; date in IBM Plex Mono |
| A person | `Avatar2D` | Flat avatar, name in Archivo, role in Inter. Always the first time a person appears |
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

- One track per act. Run `node scripts/music-plan.mjs <slug>` after `pad-gaps.mjs`; for each track in `music.json`, generate its `prompt` with the ElevenLabs connector (`creative_generate_in_flow`, node_type `music`, model `eleven_music_v2_5`, `model_parameters: { duration_seconds: generateSeconds, instrumental: true }`, one take) and save it to `public/<rawSrc>`. Run `music-plan.mjs` again: it levels each raw track to -16 LUFS with a single gain (a building track keeps its build) into `public/<src>`.
- Prompt the sound, not the story: genre, mood, instruments, tempo and how the energy moves across the track (for a building act, say when it should peak: about 2 s before the track's act ends). Keep the key family and tempo close between neighbouring acts so the crossfades sit well.
- Cost measured 21 December 2026: 7.5 credits a second, the same as one bed. Per-act tracks add about 7 s per act for the crossfade overlaps, so a 12.5 min video with 7 acts is about 800 s, roughly 6,000 credits (about $1.20 at Creator's $22 for 121,000 credits), against about 5,600 for one bed.
- Licence: commercial online use of Eleven Music needs a paid plan; Starter is "individual use" and excludes "streaming distribution", so move to Creator or above before monetising, or swap in a YouTube Audio Library track (free, cleared for monetised YouTube; credit it if the track asks).

## Description rule

Credit only third-party media (title, author, licence, link). Never mention Claude, Anthropic or ElevenLabs.
