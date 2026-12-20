import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { evolvePath } from "@remotion/paths";
import { Eyebrow, Ground, Source, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

// BlackBerry OS share of worldwide smartphone sales (%), Gartner. 2016 = Q4 2016 figure.
export const SHARE: [number, number][] = [
  [2007, 9.6],
  [2008, 16.6],
  [2009, 19.9],
  [2010, 16.0],
  [2011, 10.3],
  [2012, 5.0],
  [2013, 2.7],
  [2014, 0.8],
  [2015, 0.3],
  [2016, 0.0],
];

const L = 220, T = 230, W = 1480, H = 620, YMAX = 25;
const x = (yr: number) => L + ((yr - 2007) / 9) * W;
const y = (v: number) => T + H - (v / YMAX) * H;

export const ShareChart: React.FC<{ shareFall: number; nothing: number }> = ({ shareFall, nothing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const axes = useProgress(0, 0.6);
  // rise draws first (to 2009 peak), fall draws on "fell from about one in five to almost nothing"
  const riseP = interpolate(t, [0.4, shareFall - 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const fallP = interpolate(t, [shareFall, nothing + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });

  const rise = SHARE.slice(0, 3);
  const fall = SHARE.slice(2);
  const dRise = "M " + rise.map(([a, b]) => `${x(a)},${y(b)}`).join(" L ");
  const dFall = "M " + fall.map(([a, b]) => `${x(a)},${y(b)}`).join(" L ");
  const eR = evolvePath(riseP, dRise);
  const eF = evolvePath(fallP, dFall);
  const peak = usePop(shareFall - 0.6);
  const zero = usePop(nothing + 0.3);

  return (
    <Ground>
      <div style={{ position: "absolute", left: 120, top: 90 }}>
        <Eyebrow>BlackBerry share of smartphone sales worldwide</Eyebrow>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: axes }}>
        {[0, 5, 10, 15, 20, 25].map((v) => (
          <g key={v}>
            <line x1={L} x2={L + W} y1={y(v)} y2={y(v)} stroke={C.slate} strokeWidth={2} />
            <text x={L - 24} y={y(v) + 9} textAnchor="end" fontFamily="IBM Plex Mono" fontSize={26} fill={C.fog}>
              {v}%
            </text>
          </g>
        ))}
        {SHARE.map(([yr]) => (
          <text key={yr} x={x(yr)} y={T + H + 50} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={26} fill={C.fog}>
            {yr}
          </text>
        ))}
        <path d={dRise} fill="none" stroke={C.amber} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={eR.strokeDasharray} strokeDashoffset={eR.strokeDashoffset} />
        <path d={dFall} fill="none" stroke={C.brick} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={eF.strokeDasharray} strokeDashoffset={eF.strokeDashoffset} />
        <circle cx={x(2009)} cy={y(19.9)} r={16 * peak} fill={C.amber} />
        <circle cx={x(2016)} cy={y(0)} r={16 * zero} fill={C.brick} />
      </svg>
      <div style={{ position: "absolute", left: x(2009) - 40, top: y(19.9) - 150, opacity: peak, transform: `translateY(${(1 - peak) * 20}px)` }}>
        <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 72, color: C.amber }}>1 in 5</div>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.paper }}>19.9% · 2009</div>
      </div>
      <div style={{ position: "absolute", left: x(2016) - 300, top: y(0) - 160, opacity: zero, textAlign: "right", width: 320 }}>
        <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 72, color: C.brick }}>0.0%</div>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.paper }}>Q4 2016</div>
      </div>
      <Source>Source: Gartner, smartphone sales by operating system (annual; 2016 = Q4).</Source>
    </Ground>
  );
};
