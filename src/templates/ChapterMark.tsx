import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../theme";

/**
 * Story-curve chapter mark. At the start of each act after the first, a small
 * strip in the top-right corner shows the whole story curve (each act's energy,
 * start to end) with the act just starting highlighted, plus "Part n" and the
 * act's label. It eases in, holds, eases out. Nothing moves once it has settled.
 */
export type CurveAct = { id: string; label: string; start: number; end: number; energy: number[] };

const W = 170;
const H = 48;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const points = (acts: CurveAct[], total: number) =>
  acts.map((a) => {
    const x0 = (a.start / total) * W;
    const x1 = (a.end / total) * W;
    const y = (e: number) => 6 + (1 - e) * (H - 12);
    return { a, x0, x1, y0: y(a.energy[0]), y1: y(a.energy[a.energy.length - 1]) };
  });

const Mark: React.FC<{ acts: CurveAct[]; index: number; total: number; hold: number }> = ({ acts, index, total, hold }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const o = interpolate(t, [0, 0.5, hold - 0.6, hold], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const y = interpolate(t, [0, 0.5], [-10, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const draw = interpolate(t, [0.2, 1.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts = points(acts, total);
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x0.toFixed(1)},${p.y0.toFixed(1)} L${p.x1.toFixed(1)},${p.y1.toFixed(1)}`).join(" ");
  const cur = pts[index];
  const falling = cur.y1 > cur.y0;
  const accent = falling ? C.brick : C.amber;
  const segLen = Math.hypot(cur.x1 - cur.x0, cur.y1 - cur.y0);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 34, right: 56, display: "flex", alignItems: "center", gap: 22, padding: "12px 22px 12px 18px", background: "rgba(18,22,28,0.85)", border: `2px solid ${C.slate}`, borderRadius: 12, opacity: o, transform: `translateY(${y}px)` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block", overflow: "visible" }}>
          <path d={path} fill="none" stroke={C.fog} strokeOpacity={0.5} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
          <path d={`M${cur.x0},${cur.y0} L${cur.x1},${cur.y1}`} fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" strokeDasharray={segLen} strokeDashoffset={segLen * (1 - draw)} />
          <circle cx={cur.x0} cy={cur.y0} r={6} fill={accent} />
        </svg>
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 18, letterSpacing: 3, color: accent, textTransform: "uppercase" }}>Part {index + 1}</div>
          <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 32, lineHeight: 1.1, color: C.paper }}>{cur.a.label}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ChapterMarks: React.FC<{ acts: CurveAct[]; total: number; hold?: number; delay?: number }> = ({ acts, total, hold = 3.6, delay = 0.4 }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {acts.map((a, i) =>
        i === 0 ? null : (
          <Sequence key={a.id} name={`chapter ${a.id}`} from={Math.round((a.start + delay) * fps)} durationInFrames={Math.round(hold * fps)}>
            <Mark acts={acts} index={i} total={total} hold={hold} />
          </Sequence>
        ),
      )}
    </>
  );
};
