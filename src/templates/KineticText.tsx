import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type KineticTextProps = {
  /** One to three short lines; each lands in turn */
  lines: string[];
  /** Seconds (scene-relative) each line lands; defaults to an even stagger */
  at?: number[];
  accent?: string;
  eyebrow?: string;
  /** Strike through the first line when the second lands ("not X. Y.") */
  strikeFirst?: boolean;
  /** Which line takes the accent colour (default: last) */
  accentLine?: number;
};

/** Statement beat: words stagger in over a slow push. No flicker: only opacity and translate. */
export const KineticText: React.FC<KineticTextProps> = ({ lines, at, accent = C.amber, eyebrow, strikeFirst, accentLine }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const dur = durationInFrames / fps;
  const times = at ?? lines.map((_, i) => 0.25 + i * Math.min(1.4, Math.max(0.6, (dur - 1) / Math.max(1, lines.length))));
  const hi = accentLine ?? lines.length - 1;
  const size = lines.some((l) => l.length > 22) ? 92 : 112;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 160px", transform: `scale(${push})` }}>
        {lines.map((line, i) => (
          <Line key={i} text={line} at={times[i]} color={i === hi ? accent : C.paper} size={size} strike={strikeFirst && i === 0 ? times[1] ?? null : null} />
        ))}
      </div>
    </Ground>
  );
};

const Line: React.FC<{ text: string; at: number; color: string; size: number; strike: number | null }> = ({ text, at, color, size, strike }) => {
  const words = text.split(" ");
  const s = useProgress(strike ?? 9999, 0.5);
  return (
    <div style={{ position: "relative", margin: "10px 0", alignSelf: "flex-start" }}>
      <div style={{ display: "flex", flexWrap: "wrap", opacity: strike !== null ? 1 - 0.55 * s : 1 }}>
        {words.map((w, j) => (
          <Word key={j} w={w} at={at + j * 0.07} color={strike !== null ? interpolateColor(color, C.fog, s) : color} size={size} />
        ))}
      </div>
      {strike !== null ? (
        <div style={{ position: "absolute", left: 0, top: "52%", height: 8, borderRadius: 4, background: C.brick, width: `${s * 100}%` }} />
      ) : null}
    </div>
  );
};

const Word: React.FC<{ w: string; at: number; color: string; size: number }> = ({ w, at, color, size }) => {
  const p = useProgress(at, 0.45);
  return (
    <span style={{ fontFamily: F.head, fontWeight: 800, fontSize: size, lineHeight: 1.1, color, opacity: p, marginRight: size * 0.26, transform: `translateY(${(1 - p) * 26}px)`, display: "inline-block" }}>
      {w}
    </span>
  );
};

const interpolateColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
};
