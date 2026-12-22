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
};

const fmt = (v: number, d: number) => v.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Counts up to the spoken value (or range) on a slow push. */
export const KineticNumber: React.FC<KineticNumberProps> = ({ value, range, prefix = "", suffix = "", decimals = 0, label, eyebrow, source, accent = C.verdigris, at = 0.3, labelAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const p = useProgress(at, 1.4, Easing.out(Easing.cubic));
  const lab = usePop(labelAt ?? at + 1.2);
  // the number fades up as its count begins, so nothing reads "0" or "0–0" before it starts
  const show = interpolate(frame, [(at - 0.3) * fps, at * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [lo, hi] = range ?? [value ?? 0, value ?? 0];
  // a range: the low end is fixed and the high end climbs from it, e.g. $25–25 -> $25–50
  const text = range ? `${prefix}${fmt(lo, decimals)}–${fmt(lo + (hi - lo) * p, decimals)}${suffix}` : `${prefix}${fmt(hi * p, decimals)}${suffix}`;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${push})` }}>
        <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 190, color: accent, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", opacity: show }}>{text}</div>
        {label ? (
          <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 56, color: C.paper, marginTop: 24, opacity: lab, transform: `translateY(${(1 - lab) * 16}px)` }}>{label}</div>
        ) : null}
      </div>
      {source ? <div style={{ position: "absolute", left: 80, bottom: 24, fontFamily: F.mono, fontSize: 20, color: C.fog }}>{source}</div> : null}
    </Ground>
  );
};
