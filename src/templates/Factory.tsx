import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type FactoryProps = {
  /** Company running the line */
  name: string;
  sub?: string;
  eyebrow?: string;
  /** What rolls along the belt */
  product?: "phone" | "car";
  /** The line slows to a halt and the lights dim */
  stop?: boolean;
  /** Seconds the line starts slowing (default: just after the caption) */
  stopAt?: number;
  accent?: string;
  /** Seconds (scene-relative) the caption lands */
  at?: number;
};

const BELT_Y = 760;
const SPAN = 2400;

const Phone: React.FC<{ lit: number; accent: string }> = ({ lit, accent }) => (
  <g>
    <rect x={-34} y={-120} width={68} height={120} rx={12} fill="#1c2027" stroke="#4a525e" strokeWidth={3} />
    <rect x={-25} y={-110} width={50} height={40} rx={4} fill={accent} opacity={0.25 + 0.6 * lit} />
    {[0, 1, 2, 3].map((r) => (
      <rect key={r} x={-25} y={-58 + r * 12} width={50} height={7} rx={3} fill="#3a414c" />
    ))}
  </g>
);

const Car: React.FC<{ lit: number; accent: string }> = ({ lit, accent }) => (
  <g>
    <path d="M-90,-24 L-80,-52 L-40,-58 L-18,-86 L40,-86 L66,-58 L92,-50 L96,-24 Z" fill={C.slate} stroke="#4a525e" strokeWidth={3} />
    <path d="M-12,-80 L34,-80 L54,-60 L-28,-60 Z" fill={accent} opacity={0.25 + 0.5 * lit} />
    <circle cx={-52} cy={-20} r={18} fill="#0f1318" stroke={C.fog} strokeWidth={4} />
    <circle cx={58} cy={-20} r={18} fill="#0f1318" stroke={C.fog} strokeWidth={4} />
  </g>
);

/** A production line: products ride a belt past a press; optionally the line winds down to a halt and the lights dim. */
export const Factory: React.FC<FactoryProps> = ({ name, sub, eyebrow, product = "phone", stop, stopAt, accent = C.amber, at = 0.6 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const build = interpolate(t, [0, 0.9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const halt = stopAt ?? Math.min(at + 1.0, dur - 3.5);
  const speedAt = (s: number) => (stop ? 1 - interpolate(s, [halt, halt + 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) : 1);
  // distance travelled: integrate speed frame by frame so slowing never jumps
  let dist = 0;
  for (let f = 0; f < frame; f++) dist += 5 * speedAt(f / fps);
  const v = speedAt(t);
  const lights = stop ? interpolate(t, [halt + 0.8, halt + 3.2], [1, 0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const status = stop ? interpolate(t, [halt + 1.6, halt + 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const label = usePop(at);
  const spacing = product === "car" ? 300 : 200;
  const count = Math.ceil(SPAN / spacing);
  // the press cycles with the belt, as a function of distance (so it stops when the belt stops)
  const pressPh = (dist / spacing) % 1;
  const press = Math.pow(Math.sin(Math.PI * pressPh), 2);
  const lampCol = (k: number) => `rgba(232,163,61,${0.16 * k})`;
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 70%", opacity: build }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          {/* back wall and roof trusses */}
          <rect x={0} y={330} width={1920} height={460} fill="#1a2029" />
          {[...Array(8)].map((_, i) => (
            <path key={i} d={`M${i * 260 - 40},330 L${i * 260 + 90},250 L${i * 260 + 220},330`} fill="none" stroke="#2c343f" strokeWidth={6} />
          ))}
          <rect x={0} y={326} width={1920} height={8} fill="#2c343f" />
          {/* lamps and light cones */}
          {[360, 960, 1560].map((x) => (
            <g key={x}>
              <path d={`M${x - 40},360 L${x + 40},360 L${x + 240},${BELT_Y} L${x - 240},${BELT_Y} Z`} fill={lampCol(lights)} />
              <rect x={x - 46} y={344} width={92} height={18} rx={6} fill="#3a414c" />
              <rect x={x - 36} y={360} width={72} height={6} rx={3} fill={C.amber} opacity={0.3 + 0.7 * lights} />
            </g>
          ))}
          {/* floor */}
          <rect x={0} y={790} width={1920} height={290} fill="#14181e" />
          {/* products on the belt */}
          {[...Array(count)].map((_, i) => {
            const x = ((dist + i * spacing) % SPAN) - 240;
            const lit = interpolate(x, [700, 1000], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <g key={i} transform={`translate(${x}, ${BELT_Y})`}>
                {product === "car" ? <Car lit={lit} accent={accent} /> : <Phone lit={lit} accent={accent} />}
              </g>
            );
          })}
          {/* belt */}
          <rect x={-20} y={BELT_Y} width={1960} height={26} rx={13} fill="#2a313b" stroke="#4a525e" strokeWidth={3} />
          {[...Array(20)].map((_, i) => {
            const cx = 40 + i * 100;
            const a = (dist / 22) * (180 / Math.PI);
            return (
              <g key={i} transform={`translate(${cx}, ${BELT_Y + 13}) rotate(${a})`}>
                <circle r={10} fill="#4a525e" />
                <rect x={-2} y={-10} width={4} height={20} fill="#2a313b" />
              </g>
            );
          })}
          {/* legs */}
          {[...Array(10)].map((_, i) => (
            <rect key={i} x={80 + i * 200} y={BELT_Y + 26} width={14} height={90} fill="#2a313b" />
          ))}
          {/* press over the belt */}
          <g>
            <rect x={860} y={470} width={30} height={300} fill={C.slate} />
            <rect x={1030} y={470} width={30} height={300} fill={C.slate} />
            <rect x={840} y={440} width={240} height={60} rx={8} fill="#3a414c" />
            <rect x={920} y={500 + press * 90 * v} width={80} height={36} rx={4} fill={C.fog} />
            <rect x={950} y={500} width={20} height={press * 90 * v} fill="#4a525e" />
            {/* status light */}
            <circle cx={1060} cy={470} r={12} fill={stop ? (status > 0.5 ? C.brick : C.verdigris) : C.verdigris} opacity={0.9} />
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, background: `rgba(10,12,16,${(1 - lights) * 0.45})` }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 90, width: 1300 }}>
        {eyebrow ? <Eyebrow color={accent} style={{ opacity: build, marginBottom: 18 }}>{eyebrow}</Eyebrow> : null}
        <div style={{ opacity: label, transform: `translateY(${(1 - label) * 24}px)` }}>
          <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: C.paper }}>{name}</div>
          {sub ? <div style={{ fontFamily: F.body, fontSize: 34, color: C.fog, marginTop: 12 }}>{sub}</div> : null}
        </div>
      </div>
      {stop ? (
        <div style={{ position: "absolute", right: 120, bottom: 150, opacity: status, transform: `translateY(${(1 - status) * 16}px)`, fontFamily: F.mono, fontWeight: 500, fontSize: 34, letterSpacing: 4, color: C.brick, border: `3px solid ${C.brick}`, borderRadius: 10, padding: "10px 22px" }}>
          LINE STOPPED
        </div>
      ) : null}
    </Ground>
  );
};
