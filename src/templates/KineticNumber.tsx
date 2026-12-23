import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type KineticNumberProps = {
  /** Single value, or a [low, high] range */
  value?: number;
  range?: [number, number];
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label?: string;
  eyebrow?: string;
  source?: string;
  accent?: string;
  /** Seconds when the count starts */
  at?: number;
  /** Seconds the label lands (default: just after the count) */
  labelAt?: number;
  /** Visual beats: further numbers that count in one per entry of `beats`; earlier ones move up and shrink */
  then?: NumberItem[];
  /** Seconds (scene-relative) each `then` number lands */
  beats?: number[];
};

export type NumberItem = { value?: number; range?: [number, number]; prefix?: string; suffix?: string; decimals?: number; label?: string; accent?: string };

const NumberBlock: React.FC<NumberItem & { at: number; labelAt?: number; size?: number }> = ({ value, range, prefix = "", suffix = "", decimals = 0, label, accent = C.verdigris, at, labelAt, size = 190 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useProgress(at, 1.4, Easing.out(Easing.cubic));
  const lab = usePop(labelAt ?? at + 1.2);
  const show = interpolate(frame, [(at - 0.3) * fps, at * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [lo, hi] = range ?? [value ?? 0, value ?? 0];
  const text = range ? `${prefix}${fmt(lo, decimals)}–${fmt(lo + (hi - lo) * p, decimals)}${suffix}` : `${prefix}${fmt(hi * p, decimals)}${suffix}`;
  // long values (e.g. "up to $900 million") step down a size so they stay on screen
  const full = range ? `${prefix}${fmt(lo, decimals)}–${fmt(hi, decimals)}${suffix}` : `${prefix}${fmt(hi, decimals)}${suffix}`;
  const fs = full.length > 13 ? Math.min(size, Math.floor((1700 / full.length) * 1.66)) : size;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: fs, color: accent, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", opacity: show }}>{text}</div>
      {label ? <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 56, color: C.paper, marginTop: 24, opacity: lab, transform: `translateY(${(1 - lab) * 16}px)` }}>{label}</div> : null}
    </div>
  );
};

const fmt = (v: number, d: number) => v.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Counts up to the spoken value (or range) on a slow push; optional further numbers stack in per beat. */
export const KineticNumber: React.FC<KineticNumberProps> = ({ value, range, prefix = "", suffix = "", decimals = 0, label, eyebrow, source, accent = C.verdigris, at = 0.3, labelAt, then = [], beats = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const t = frame / fps;
  const items: (NumberItem & { at: number; labelAt?: number })[] = [
    { value, range, prefix, suffix, decimals, label, accent, at, labelAt },
    ...then.map((x, i) => ({ accent, ...x, at: (beats[i] ?? 9999) + 0.35, labelAt: (beats[i] ?? 9999) + 0.9 })),
  ];
  // how far the stack has moved on: 0 = first number centred, 1 = second, ...
  const moves = then.map((_, i) => interpolate(t, [beats[i] ?? 9999, (beats[i] ?? 9999) + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }));
  const a = moves.reduce((x, y) => x + y, 0);
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        {items.map((it, i) => {
          const d = i - a; // 0 = centre, negative = moved up
          const appear = i === 0 ? 1 : moves[i - 1];
          const sc = d < 0 ? 1 - 0.45 * Math.min(1, -d) : 1;
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 540, transform: `translateY(-50%) translateY(${d < 0 ? d * 330 : (1 - appear) * 120}px) scale(${sc})`, opacity: d < 0 ? (d >= -1 ? 1 + 0.45 * d : Math.max(0, 0.55 * (2 + d))) : appear, display: "flex", justifyContent: "center" }}>
              <NumberBlock {...it} />
            </div>
          );
        })}
      </div>
      {source ? <div style={{ position: "absolute", left: 80, bottom: 24, fontFamily: F.mono, fontSize: 20, color: C.fog }}>{source}</div> : null}
    </Ground>
  );
};
