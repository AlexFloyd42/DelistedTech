import React from "react";
import { AbsoluteFill } from "remotion";
import { Device } from "../components/things";
import { C, F } from "../theme";

/** YouTube thumbnails for "What happened to BlackBerry?" (1280x720). Two variants for Test & Compare. */

const Ground: React.FC<{ children: React.ReactNode; glow?: string }> = ({ children, glow = "rgba(232,163,61,0.22)" }) => (
  <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 30% 55%, ${glow} 0%, transparent 55%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
    {children}
  </AbsoluteFill>
);

/** A: the drop. The Bold 9000 beside a share line that rises, peaks and falls off a cliff to zero. */
export const ThumbA: React.FC = () => {
  // share line, 2007-2016 (Gartner, from osShare): rise to 2009 peak, fall to ~0
  const pts = [9.6, 16.6, 19.9, 16, 10.5, 5, 1.9, 0.5, 0.2, 0];
  const x0 = 540, x1 = 1150, yb = 560, yt = 220, ymax = 20;
  const xy = pts.map((v, i) => [x0 + (i * (x1 - x0)) / (pts.length - 1), yb - (v / ymax) * (yb - yt)] as const);
  const path = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const peak = xy[2];
  return (
    <Ground>
      <div style={{ position: "absolute", left: 40, top: 70, transform: "rotate(-8deg)", filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
        <Device kind="bold9000" height={600} screen="email" />
      </div>
      <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={x0} y1={yb} x2={x1} y2={yb} stroke={C.slate} strokeWidth={4} />
        <path d={xy.slice(0, 3).map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")} fill="none" stroke={C.amber} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        <path d={xy.slice(2).map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")} fill="none" stroke={C.brick} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={peak[0]} cy={peak[1]} r={16} fill={C.amber} />
        <circle cx={xy[xy.length - 1][0]} cy={xy[xy.length - 1][1]} r={20} fill={C.brick} stroke={C.paper} strokeWidth={5} />
        <path d={path} fill="none" stroke="transparent" />
      </svg>
      <div style={{ position: "absolute", right: 60, top: 40, textAlign: "right", fontFamily: F.head, fontWeight: 900, lineHeight: 0.95, letterSpacing: -2 }}>
        <div style={{ fontSize: 120, color: C.paper }}>$83B</div>
        <div style={{ fontSize: 150, color: C.brick }}>→ 0%</div>
      </div>
    </Ground>
  );
};

/** B: the face-off. A dimming, cracked Bold 9000 against a glowing all-screen phone. */
export const ThumbB: React.FC = () => (
  <Ground glow="rgba(232,233,218,0.16)">
    <div style={{ position: "absolute", left: 120, top: 190, transform: "rotate(-10deg)", filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
      <Device kind="bold9000" height={500} screen="email" dark={0.55} />
      {/* crack across the screen */}
      <svg width={360} height={500} style={{ position: "absolute", left: 0, top: 0 }} viewBox="0 0 360 500">
        <path d="M70,80 L140,150 L120,190 L200,230 L180,270 L260,300" fill="none" stroke={C.paper} strokeWidth={5} strokeLinejoin="round" opacity={0.9} />
        <path d="M140,150 L190,130 M200,230 L245,215" fill="none" stroke={C.paper} strokeWidth={3} opacity={0.7} />
      </svg>
    </div>
    <div style={{ position: "absolute", right: 150, top: 150, transform: "rotate(6deg)", filter: "drop-shadow(0 0 60px rgba(233,228,218,.35))" }}>
      <Device kind="iphone" height={540} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: F.head, fontWeight: 900, fontSize: 112, letterSpacing: -2, color: C.paper, textShadow: "0 6px 0 rgba(0,0,0,.45)" }}>
      WHAT <span style={{ color: C.amber }}>HAPPENED?</span>
    </div>
    <div style={{ position: "absolute", left: 600, top: 380, fontFamily: F.head, fontWeight: 900, fontSize: 90, color: C.brick, textShadow: "0 6px 0 rgba(0,0,0,.45)" }}>VS</div>
  </Ground>
);
