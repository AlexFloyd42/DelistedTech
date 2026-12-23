import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type CellTowerProps = {
  /** Carrier name, e.g. "Cingular" */
  name: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds (scene-relative) the name lands */
  at?: number;
  /** Rings crowd in and turn brick: a network under strain */
  overload?: boolean;
};

/** A carrier mast sending out signal rings that expand and fade on an endless, seamless loop. */
export const CellTower: React.FC<CellTowerProps> = ({ name, sub, eyebrow, accent = C.amber, at = 0.6, overload }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const build = interpolate(t, [0, 1.1], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ringsOn = interpolate(t, [0.8, 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strain = overload ? interpolate(t, [at + 0.6, Math.max(at + 1.6, dur - 1.5)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 0;
  const label = usePop(at);
  const H = 620;
  const topY = 1000 - H;
  // rings: each one's phase runs 0 -> 1 and wraps where its opacity is already 0, so the loop never jumps
  const N = 5;
  // integrate the ring rate so a speed change never makes the rings jump
  let cycles = 0;
  for (let f = 0; f < frame; f++) {
    const s = overload ? interpolate(f / fps, [at + 0.6, Math.max(at + 1.6, dur - 1.5)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 0;
    cycles += 1 / ((2.8 - 1.2 * s) * fps);
  }
  const rings = [...Array(N)].map((_, i) => {
    const ph = (((cycles + i / N) % 1) + 1) % 1;
    const o = Math.sin(Math.PI * ph) * (1 - ph) * 1.6 * ringsOn;
    return { r: 50 + ph * 430, o };
  });
  const col = (o: number) => (strain > 0 ? mix(accent, C.brick, strain) : accent) + Math.round(Math.max(0, Math.min(1, o)) * 255).toString(16).padStart(2, "0");
  const beacon = 0.55 + 0.45 * Math.sin(t * 2.2);
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "30% 90%" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          {/* signal rings: arcs around the antenna head */}
          {rings.map((r, i) => (
            <g key={i}>
              <path d={arc(560, topY + 60, r.r, 35, 145)} fill="none" stroke={col(r.o)} strokeWidth={6} strokeLinecap="round" />
              <path d={arc(560, topY + 60, r.r, 215, 325)} fill="none" stroke={col(r.o)} strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
          {/* hills */}
          <path d="M0,1000 C300,930 520,960 760,990 C1000,1020 1300,940 1920,980 L1920,1080 L0,1080 Z" fill="#1a2029" />
          {/* lattice mast */}
          <g opacity={build} transform={`translate(0, ${(1 - build) * 120})`}>
            <path d={`M490,1000 L548,${topY + 80} L572,${topY + 80} L630,1000`} fill="none" stroke={C.paper} strokeWidth={8} strokeLinejoin="round" />
            {[...Array(9)].map((_, i) => {
              const y1 = 1000 - i * ((H - 80) / 9);
              const y2 = 1000 - (i + 1) * ((H - 80) / 9);
              const w1 = 70 - (i / 9) * 58;
              const w2 = 70 - ((i + 1) / 9) * 58;
              return (
                <g key={i} stroke={C.paper} strokeWidth={4} opacity={0.8}>
                  <line x1={560 - w1} y1={y1} x2={560 + w2} y2={y2} />
                  <line x1={560 + w1} y1={y1} x2={560 - w2} y2={y2} />
                  <line x1={560 - w2} y1={y2} x2={560 + w2} y2={y2} />
                </g>
              );
            })}
            {/* antenna panels */}
            {[-1, 1].map((s) => (
              <rect key={s} x={560 + s * 34 - 10} y={topY + 20} width={20} height={90} rx={4} fill={C.fog} stroke={C.ink} strokeWidth={2} />
            ))}
            <rect x={550} y={topY + 4} width={20} height={110} rx={4} fill="#9aa2ad" />
            <line x1={560} y1={topY - 40} x2={560} y2={topY + 4} stroke={C.paper} strokeWidth={6} />
            <circle cx={560} cy={topY - 44} r={10} fill={C.brick} opacity={beacon} />
            {/* equipment hut */}
            <rect x={650} y={930} width={130} height={70} rx={4} fill={C.slate} />
            <rect x={668} y={948} width={36} height={52} fill="#20262e" />
          </g>
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1080, top: 430, width: 740, opacity: label, transform: `translateY(${(1 - label) * 24}px)` }}>
        <Eyebrow color={accent} style={{ fontSize: 26, marginBottom: 14 }}>{eyebrow ? `Carrier · ${eyebrow}` : "Carrier"}</Eyebrow>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 96, lineHeight: 1.0, color: C.paper }}>{name}</div>
        {sub ? <div style={{ fontFamily: F.body, fontSize: 38, color: C.fog, marginTop: 18, lineHeight: 1.2 }}>{sub}</div> : null}
      </div>
    </Ground>
  );
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
};

const mix = (a: string, b: string, k: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, "0")).join("");
};
