import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type Milestone = { at: number; date: string; title: string; sub: string; color?: string };

const SPACING = 760;

/** Horizontal timeline; the camera glides to each milestone as it is spoken. */
export const Timeline: React.FC<{ milestones: Milestone[]; eyebrow: string; dateSize?: number; children?: React.ReactNode }> = ({
  milestones,
  eyebrow,
  dateSize = 96,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // camera x: ease between milestone positions
  let camX = 0;
  milestones.forEach((m, i) => {
    if (i === 0) return;
    camX += interpolate(t, [m.at - 0.3, m.at + 0.6], [0, SPACING], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  });
  const lineP = useProgress(0, 0.8);
  const last = milestones[milestones.length - 1];
  const lineLen = interpolate(t, [0, last.at + 0.6], [300, SPACING * (milestones.length - 1) + 600], {
    extrapolateRight: "clamp",
  });
  return (
    <Ground>
      <div style={{ position: "absolute", left: 120, top: 110 }}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      <div style={{ position: "absolute", left: 560 - camX, top: 560 }}>
        <div style={{ position: "absolute", left: -300, top: -3, height: 6, width: lineLen * lineP, background: C.slate }} />
        {milestones.map((m, i) => (
          <Node key={i} m={m} x={i * SPACING} dateSize={dateSize} />
        ))}
      </div>
      {children}
    </Ground>
  );
};

const Node: React.FC<{ m: Milestone; x: number; dateSize: number }> = ({ m, x, dateSize }) => {
  const p = usePop(m.at);
  const col = m.color ?? C.amber;
  return (
    <div style={{ position: "absolute", left: x, top: 0 }}>
      <div
        style={{
          position: "absolute",
          left: -22,
          top: -22,
          width: 44,
          height: 44,
          borderRadius: 22,
          background: col,
          transform: `scale(${p})`,
          boxShadow: `0 0 ${30 * p}px ${col}`,
        }}
      />
      <div style={{ position: "absolute", left: -2, top: -260, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: dateSize, color: col, whiteSpace: "nowrap" }}>{m.date}</div>
      </div>
      <div style={{ position: "absolute", left: -2, top: 60, width: 640, opacity: p, transform: `translateY(${(1 - p) * -20}px)` }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 52, color: C.paper, lineHeight: 1.1 }}>{m.title}</div>
        <div style={{ fontFamily: F.body, fontSize: 30, color: C.fog, marginTop: 12 }}>{m.sub}</div>
      </div>
    </div>
  );
};
