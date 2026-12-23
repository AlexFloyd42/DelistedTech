import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { C, F } from "../theme";

export type ShareGridProps = {
  /** How many of `total` icons light up, e.g. 34 of 100 for "more than a third" */
  share: number;
  total?: number;
  /** Columns in the grid */
  cols?: number;
  /** Big figure beside the grid, e.g. "1 in 3" */
  figure?: string;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds (scene-relative) the icons start lighting up */
  at?: number;
  /** Seconds the lit icons start going dark again, last lit first (a share draining away) */
  drainAt?: number;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A small phone icon: rounded body, screen, keyboard strip. */
const Phone: React.FC<{ x: number; y: number; on: number; accent: string }> = ({ x, y, on, accent }) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={0} y={0} width={34} height={56} rx={7} fill={on > 0.5 ? "#232a33" : "#1a2028"} stroke={on > 0 ? accent : "#3a414c"} strokeWidth={2.5} strokeOpacity={0.35 + 0.65 * on} />
    <rect x={5} y={6} width={24} height={20} rx={2} fill={accent} opacity={0.12 + 0.78 * on} />
    <rect x={5} y={32} width={24} height={16} rx={2} fill="#3a414c" opacity={0.5 + 0.3 * on} />
  </g>
);

/** A grid of phone icons; a share of them light up one by one in reading order. */
export const ShareGrid: React.FC<ShareGridProps> = ({ share, total = 100, cols = 10, figure, caption, sub, eyebrow, accent = C.amber, at = 0.6, drainAt }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const grid = interpolate(t, [0, 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // light the share over at most 2 s, finishing well before the cut
  const span = Math.max(0.8, Math.min(2, dur - at - 1.2));
  const label = interpolate(t, [at + span * 0.6, at + span * 0.6 + 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rows = Math.ceil(total / cols);
  const gx = 48;
  const gy = 70;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 140, top: 540, transform: `translateY(-50%) scale(${push}) translateY(${(1 - grid) * 30}px)`, transformOrigin: "0% 50%", opacity: grid }}>
        <svg width={cols * gx} height={rows * gy} viewBox={`0 0 ${cols * gx} ${rows * gy}`}>
          {[...Array(total)].map((_, i) => {
            const on = i < share ? interpolate(t, [at + (i / Math.max(1, share)) * span, at + (i / Math.max(1, share)) * span + 0.25], [0, 1], clamp) : 0;
            const d = drainAt !== undefined ? drainAt + ((share - 1 - i) / Math.max(1, share)) * 1.6 : 9999;
            const lit = on * (1 - interpolate(t, [d, d + 0.3], [0, 1], clamp));
            return <Phone key={i} x={(i % cols) * gx + 7} y={Math.floor(i / cols) * gy + 7} on={lit} accent={accent} />;
          })}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1080, top: 540, width: 720, transform: `translateY(-50%) translateY(${(1 - label) * 24}px)`, opacity: label }}>
        {figure ? <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 150, lineHeight: 1, color: accent }}>{figure}</div> : null}
        {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: C.paper, marginTop: 20 }}>{caption}</div> : null}
        {sub ? <div style={{ fontFamily: F.body, fontSize: 32, color: C.fog, marginTop: 14 }}>{sub}</div> : null}
      </div>
    </Ground>
  );
};
