import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { evolvePath } from "@remotion/paths";
import { Eyebrow, Ground, Source, useProgress } from "../components/kit";
import { C, F } from "../theme";

// RIM market value, approx. US$bn, stylised steps 2003 -> mid-2008
const STEPS = [1, 3, 8, 12, 20, 34, 45, 70, 83];

export const ValueCounter: React.FC<{ value: number }> = ({ value }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [value * fps, (value + 2.6) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const n = Math.round(80 * p);
  const W = 1500;
  const H = 300;
  const pts = STEPS.map((v, i) => `${(i / (STEPS.length - 1)) * W},${H - (v / 85) * H}`).join(" L ");
  const d = `M ${pts}`;
  const ev = evolvePath(p, d);
  const intro = useProgress(0, 0.5);
  return (
    <Ground>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150, opacity: intro }}>
        <Eyebrow>Research In Motion · market value · June 2008</Eyebrow>
        <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 260, color: C.verdigris, letterSpacing: -6, marginTop: 10 }}>
          ${n}bn{p > 0.98 ? "+" : ""}
        </div>
      </AbsoluteFill>
      <svg width={W} height={H + 20} style={{ position: "absolute", left: 210, top: 640, overflow: "visible" }}>
        <path d={d} fill="none" stroke={C.amber} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      </svg>
      <Source>Illustrative curve. Peak value: c. US$83bn, June 2008.</Source>
    </Ground>
  );
};
