import { Easing, interpolate } from "remotion";

/** A value that eases from one level to the next: [start time, duration, target] segments */
export type Seg = { t0: number; t1: number; v0: number; v1: number; out?: boolean };

const ease = Easing.inOut(Easing.cubic);

export const buildTrack = (from: number, first: { at: number; dur: number; value: number; out?: boolean }, steps: { at: number; dur?: number; value: number }[]): Seg[] => {
  const segs: Seg[] = [{ t0: first.at, t1: first.at + first.dur, v0: from, v1: first.value, out: first.out }];
  steps.forEach((s) => {
    const prev = segs[segs.length - 1].v1;
    segs.push({ t0: s.at, t1: s.at + (s.dur ?? 1.2), v0: prev, v1: s.value });
  });
  return segs;
};

export const valueAt = (segs: Seg[], t: number, from: number): number => {
  let v = from;
  for (const s of segs) {
    if (t < s.t0) break;
    v = interpolate(t, [s.t0, s.t1], [s.v0, s.v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: s.out ? Easing.out(Easing.cubic) : ease });
  }
  return v;
};

/**
 * For n items, where item i is present while count(value) > i: the times each item arrives or leaves.
 * Returns per item a list of { at, on } events, in time order.
 */
export const itemEvents = (segs: Seg[], from: number, n: number, count: (v: number) => number) => {
  const ev: { at: number; on: boolean }[][] = [...Array(n)].map(() => []);
  let prev = count(from);
  const SAMPLES = 60;
  segs.forEach((s) => {
    for (let k = 1; k <= SAMPLES; k++) {
      const t = s.t0 + ((s.t1 - s.t0) * k) / SAMPLES;
      const c = count(valueAt(segs, t, from));
      if (c > prev) for (let i = prev; i < c; i++) ev[i].push({ at: t, on: true });
      if (c < prev) for (let i = c; i < prev; i++) ev[i].push({ at: t, on: false });
      prev = c;
    }
  });
  return { initial: count(from), ev };
};

export const fmtNum = (v: number, d = 0) => v.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });

/** A small deterministic pseudo-random number in 0..1 */
export const rnd = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
