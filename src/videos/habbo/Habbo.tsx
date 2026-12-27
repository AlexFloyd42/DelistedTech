import React from "react";
import { AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import cuesJson from "../../../videos/habbo/cues.json";
import curve from "../../../videos/habbo/curve.json";
import musicJson from "../../../videos/habbo/music.json";
import wordsJson from "../../../videos/habbo/words.json";
import { SceneFade } from "../../components/kit";
import { ChapterMarks } from "../../templates/ChapterMark";
import { MusicCurve } from "../../templates/MusicCurve";
import { C } from "../../theme";
import type { Ctx, Shot } from "./px";
import { SHOTS } from "./scenes";

/** One shot per cue (s01 to s78). Every beat is timed from the spoken word that triggers it (words.json). */
const cues = cuesJson as unknown as { total: number; scenes: Record<string, number>; acts: Record<string, number> };
export const TOTAL = cues.total + curve.endHold;
const IDS = Object.keys(cues.scenes).sort((a, b) => cues.scenes[a] - cues.scenes[b]);
const startOf = (i: number) => (i < IDS.length ? cues.scenes[IDS[i]] : TOTAL);

const WORDS: Record<string, [string, number][]> = {};
for (const [id, word, at] of wordsJson as unknown as [string, string, number][]) (WORDS[id] ??= []).push([word, at]);
const finder = (id: string) => (word: string, nth = 0) => {
  const hit = (WORDS[id] ?? []).filter(([w]) => w === word)[nth];
  if (!hit) throw new Error(`${id}: "${word}" (${nth}) is not in the narration`);
  return hit[1];
};

const ACTS = curve.acts.map((a, i) => ({ id: a.id, label: a.label, energy: a.energy, start: cues.acts[a.id], end: i < curve.acts.length - 1 ? cues.acts[curve.acts[i + 1].id] : TOTAL }));

const Blank: Shot = () => <AbsoluteFill style={{ background: C.slate }} />;

export const Habbo: React.FC<{ voiceover: string; music: boolean }> = ({ voiceover, music }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {IDS.map((id, i) => {
        const start = startOf(i), slot = startOf(i + 1) - start;
        // the incoming shot is fully opaque at 0.25 s; the outgoing one stays beneath it a little longer, so a cut never dips
        const dur = i < IDS.length - 1 ? slot + 0.4 : slot;
        const ctx: Ctx = { dur: slot, w: finder(id) };
        const S = SHOTS[id] ?? Blank;
        return (
          <Sequence key={id} name={id} from={f(start)} durationInFrames={f(start + dur) - f(start)}>
            <SceneFade dur={dur} inS={i === 0 ? 0 : 0.25} outS={0.01}><S {...ctx} /></SceneFade>
          </Sequence>
        );
      })}
      <ChapterMarks acts={ACTS} total={TOTAL} />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
      {music ? <MusicCurve tracks={musicJson.tracks} base={0.091} total={TOTAL} crossfade={musicJson.crossfade} liftAt={cues.total + 0.4} /> : null}
    </AbsoluteFill>
  );
};

/** Review aid: frame n shows the video at sample n (each shot at 20, 55 and 92 per cent), for contact sheets */
const FRACS = [0.2, 0.55, 0.92];
const SHEET_COUNT = IDS.length * FRACS.length;
export const HabboSheet: React.FC = () => {
  const n = Math.min(useCurrentFrame(), SHEET_COUNT - 1), { fps } = useVideoConfig();
  const i = Math.floor(n / FRACS.length), at = startOf(i) + (startOf(i + 1) - startOf(i)) * FRACS[n % FRACS.length];
  return <Freeze frame={Math.round(at * fps)}><Habbo voiceover="" music={false} /></Freeze>;
};
