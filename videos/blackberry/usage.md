# Claude usage per stage: blackberry (first full-length, measured test)

| Stage | Model / effort | Subagent tokens | Tool calls | Wall time | Notes |
|---|---|---|---|---|---|
| 1 Brief | main session (Opus 5.5) | (in main) | – | – | Written by main session, idea-picker skipped (topic already chosen) |
| 2 Research | Sonnet 5.5 / medium | 115,104 | 54 | 3 m 43 s | 108 claims, 10 quotes |
| 3 Fact-check | Opus 5.5 / high | 254,238 | 170 | 13 m 16 s | 71 verified, 30 corrected, 7 unverifiable; OS-share chart rebuilt from Gartner |
| 4 Script | Opus 5.5 / high | 164,366 | 20 | 9 m 7 s | 1,621 words, 94 scenes, 33 paragraphs, 5 clips, 14 photos |
| Doc + media list | main session (Opus 5.5) | (not metered per stage) | ~12 | ~10 m | Claude Doc review copy, MEDIA-NEEDED.md, reused 4 demo files |

Subagent total so far: 533,708 tokens (stages 2-4). Main-session orchestration not split out by the harness.
| 5 Scene plan | Opus 5.5 / medium | 118,795 | 10 | 3 m 39 s | 94 scenes, 7 acts, 16 bespoke (BarLineChart, KineticNumber, QuoteCard, KineticText, PushDiagram, film card) |
| 8 Scene code | Sonnet 5.5 / high | 205,368 | 30 | 5 m 32 s | 94 shots wired, provisional cues; ~40 stills checked |
| 8b Bespoke templates | main session (Opus 5.5) | (main) | ~10 | ~15 m | 6 new reusable templates |
| 6 Voiceover + cues | main (MCP) + Sonnet 5.5 / medium | 95,811 | 6 | 1 m 22 s | VO 648.6 s raw, 4,682 credits; padded 732.3 s; music 7 tracks 5,910 credits; s20 cut fixed from transcript |
| 10 Description | Haiku 5.5 / low | 109,582 | 7 | 21 s | chapters + credits |
| 9 Render + QA | cloud render (42 min, 4 cores) + Sonnet 5.5 / low QA | 93,883 | 15 | 2 m 14 s | flicker clean; loudness -23.7 LUFS fixed to -14.1 by two-pass loudnorm on audio only |

Subagent total: 1,357,609 tokens across stages 2-10 (plus main-session orchestration, not split out).
ElevenLabs: voice 4,682 + music 5,910 = 10,592 credits.
| 11 Revision (Alex review 22 Dec) | Opus 5.5 / medium, 9 new templates + re-plan | 269,561 | 81 | 16 m 38 s | calendars 18 to 10, buildings 15 to 2, avatar-first |
| 12 Re-render | single-threaded (--concurrency=1), 36 min | - | - | - | first parallel render dropped the StockBoard caption on random frames |
| 13 Dead-time pass (Alex review 22 Dec) | Opus 5.5 / medium: beats.mjs, BeatLayer, beats on 67 shots | 259,265 | - | 15 m 27 s | dead stretches >5 s: 57 (481 s) to 0-2 borderline (≤5.2 s); render 37 min single-threaded |
| 14 Revision 4 (Alex review 23 Dec) | Opus 5.5 / medium: DeviceModel (10 models), photos out, zooms out | 271,408 | 95 | 46 m 31 s | new hook VO 170 credits; render 38 min; dead-time checker now pixel-change based: 0 holds over 5 s |
| 15 v5 (Alex review 23 Dec evening) | Opus 5.5 / medium: MoneyPile, PeopleSwarm, DeviceStream and 6 more; 22 text shots replaced | 312,374 | 77 | 43 m | render 44 min; 0 holds over 5 s |
