import React from "react";
import { Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";

/**
 * Story-curve music: one track per act (from videos/<slug>/music.json, written by
 * scripts/music-plan.mjs), handed over with equal-power crossfades centred on each
 * act break. The level follows the act's energy a little (about ±2 dB around `base`),
 * ducks under real clips, lifts on the end card and fades out at the end.
 */
export type MusicTrack = { act: string; src: string; start: number; end: number; energy: number[]; ready?: boolean };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const MusicCurve: React.FC<{
  tracks: MusicTrack[];
  total: number;
  crossfade?: number;
  /** Remotion volume at middling energy; 0.13 sits about 18 dB under the narration */
  base?: number;
  /** windows (seconds) where real clips play their own audio */
  ducks?: { from: number; to: number }[];
  /** time the end card starts; the music lifts from here */
  liftAt?: number;
}> = ({ tracks, total, crossfade = 2.5, base = 0.13, ducks = [], liftAt }) => {
  const { fps } = useVideoConfig();
  const h = crossfade / 2;
  const level = (t: number) => {
    let v = 1;
    for (const d of ducks) v *= interpolate(t, [d.from - 0.3, d.from + 0.2, d.to - 0.2, d.to + 0.3], [1, 0.4, 0.4, 1], clamp);
    if (liftAt !== undefined) v *= interpolate(t, [liftAt, liftAt + 0.8], [1, 1.6], clamp);
    return v;
  };
  return (
    <>
      {tracks.map((tr, i) => {
        const first = i === 0;
        const last = i === tracks.length - 1;
        const from = first ? 0 : tr.start - h;
        const to = last ? total : tr.end + h;
        const vol = (t: number) => {
          const e = interpolate(t, [tr.start, tr.end], [tr.energy[0], tr.energy[tr.energy.length - 1]], clamp);
          const shape = 0.75 + 0.5 * e;
          // equal-power fades so the hand-over never dips or bumps
          const pin = first ? interpolate(t, [0, 1.5], [0, 1], clamp) : Math.sin((interpolate(t, [tr.start - h, tr.start + h], [0, 1], clamp) * Math.PI) / 2);
          const pout = last ? interpolate(t, [total - 1.6, total], [1, 0], clamp) : Math.cos((interpolate(t, [tr.end - h, tr.end + h], [0, 1], clamp) * Math.PI) / 2);
          return base * shape * pin * pout * level(t);
        };
        if (tr.ready === false) return null;
        return (
          <Sequence key={tr.act} name={`music ${tr.act}`} from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round((to - from) * fps))} layout="none">
            <Audio src={staticFile(tr.src)} volume={(f) => vol(from + f / fps)} />
          </Sequence>
        );
      })}
    </>
  );
};
