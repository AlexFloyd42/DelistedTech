import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground } from "../components/kit";
import { Device, type DeviceKind } from "../components/things";
import { C, F } from "../theme";

export type StageRevealProps = {
  /** On top of the world: the device standing on a globe */
  hero: DeviceKind;
  heroLabel?: string;
  /** What was waiting on stage: revealed as the curtains part */
  reveal: DeviceKind;
  revealLabel?: string;
  /** Seconds the camera moves from the globe to the stage */
  revealAt?: number;
  /** A tag that pops over the stage, e.g. "2007: two years earlier" */
  tag?: string;
  tagAt?: number;
  accent?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Two places in one move: the hero on top of the world, then a stage where its rival is unveiled. */
export const StageReveal: React.FC<StageRevealProps> = ({ hero, heroLabel, reveal, revealLabel, revealAt = 3, tag, tagAt, accent = C.amber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pan = interpolate(t, [revealAt, revealAt + 1.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const heroIn = interpolate(t, [0, 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.2)) });
  const globe = interpolate(t, [0, 1.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const curtain = interpolate(t, [revealAt + 0.9, revealAt + 2.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const spot = interpolate(t, [revealAt + 1.3, revealAt + 2.0], [0, 1], clamp);
  const tg = tagAt !== undefined ? interpolate(t, [tagAt, tagAt + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) }) : 0;
  const lab = interpolate(t, [0.6, 1.1], [0, 1], clamp);
  return (
    <Ground>
      <div style={{ position: "absolute", left: 0, top: 0, width: 3840, height: 1080, transform: `translateX(${-1920 * pan}px)` }}>
        {/* panel 1: the globe */}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <g transform={`translate(960, ${1640 - 140 * globe})`}>
            <circle r={820} fill="#1d3a3f" />
            <circle r={820} fill="none" stroke={C.verdigris} strokeWidth={6} />
            {[-500, -250, 0, 250, 500].map((x) => (
              <ellipse key={x} cx={0} cy={0} rx={Math.abs(x) < 1 ? 2 : 820 - Math.abs(x)} ry={820} fill="none" stroke={C.verdigris} strokeOpacity={0.35} strokeWidth={3} />
            ))}
            {[-600, -400, -200].map((y) => (
              <line key={y} x1={-Math.sqrt(820 * 820 - y * y)} x2={Math.sqrt(820 * 820 - y * y)} y1={y} y2={y} stroke={C.verdigris} strokeOpacity={0.35} strokeWidth={3} />
            ))}
            <path d="M-300,-700 C-200,-760 -80,-740 -40,-680 C0,-620 -120,-560 -220,-600 Z M120,-760 C220,-800 340,-760 380,-690 C300,-650 180,-660 120,-760 Z" fill={C.verdigris} opacity={0.6} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 960, top: 1640 - 140 * globe - 820 + 12, transform: `translate(-50%, -100%) translateY(${(1 - heroIn) * -500}px)`, filter: "drop-shadow(0 26px 30px rgba(0,0,0,.6))" }}>
          <Device kind={hero} height={440} t={t} />
        </div>
        {heroLabel ? <div style={{ position: "absolute", left: 0, width: 1920, top: 110, textAlign: "center", fontFamily: F.head, fontWeight: 800, fontSize: 72, color: C.paper, opacity: lab }}>{heroLabel}</div> : null}
        {/* panel 2: the stage */}
        <div style={{ position: "absolute", left: 1920, top: 0, width: 1920, height: 1080, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 820, bottom: 0, background: "#1f252d" }} />
          <div style={{ position: "absolute", left: 360, right: 360, top: 790, height: 50, background: "#2c333d", borderRadius: 8 }} />
          <div style={{ position: "absolute", left: 960 - 420, top: 0, width: 840, height: 840, background: `linear-gradient(180deg, ${accent}00 0%, ${accent}33 60%, ${accent}55 100%)`, clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", opacity: spot }} />
          <div style={{ position: "absolute", left: 960, top: 800, transform: "translate(-50%, -100%)", filter: "drop-shadow(0 26px 30px rgba(0,0,0,.6))", opacity: 0.3 + 0.7 * spot }}>
            <Device kind={reveal} height={520} t={t} />
          </div>
          {/* curtains */}
          {[0, 1].map((k) => (
            <div key={k} style={{ position: "absolute", top: 0, height: 840, width: 980, [k === 0 ? "left" : "right"]: -20 - 760 * curtain, background: `repeating-linear-gradient(90deg, #6e2a22 0px, #8a352b 40px, #6e2a22 80px)`, boxShadow: "0 0 60px rgba(0,0,0,.6)" }} />
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: "#5a221c" }} />
          {revealLabel ? <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: F.head, fontWeight: 800, fontSize: 64, color: C.paper, opacity: spot }}>{revealLabel}</div> : null}
          {tag ? (
            <div style={{ position: "absolute", right: 90, top: 200, transform: `scale(${tg})`, transformOrigin: "100% 50%", background: accent, color: C.ink, fontFamily: F.head, fontWeight: 900, fontSize: 50, padding: "14px 30px", borderRadius: 14, whiteSpace: "nowrap", boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}>{tag}</div>
          ) : null}
        </div>
      </div>
    </Ground>
  );
};
