import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type InstitutionKind = "bank" | "office";

export type InstitutionProps = {
  kind: InstitutionKind;
  /** Name on the building and under it, e.g. "Wall Street", "Research In Motion" */
  name: string;
  sub?: string;
  eyebrow?: string;
  /** Text on the building's sign (defaults to name) */
  sign?: string;
  /** Seconds (scene-relative) when the name lands */
  at?: number;
  /** bank: scrolling ticker values */
  ticker?: string[];
  /** bank: loop the tape without ever jumping or running empty */
  seamlessTicker?: boolean;
  /** office: number of floors */
  floors?: number;
  accent?: string;
};

/** Classical bank / exchange front with a stock ticker running across it. */
const Bank: React.FC<{ sign: string; ticker: string[]; accent: string; seamless?: boolean }> = ({ sign, ticker, accent, seamless }) => {
  const frame = useCurrentFrame();
  const build = useProgress(0, 0.9, Easing.out(Easing.cubic));
  const cols = 6;
  const tape = ticker.join("     ▲  ");
  const scroll = (frame * 4 + 700) % 1800;
  // seamless: one unit is the tape plus its separator (IBM Plex Mono advances 0.6 em = 18 px at 30 px)
  const unit = tape + "     ▲  ";
  const unitW = unit.length * 18;
  const left = seamless ? -((frame * 4) % unitW) : 860 - scroll;
  const text = seamless ? unit.repeat(Math.ceil(860 / unitW) + 1) : tape + "     ▲  " + tape;
  return (
    <div>
    <svg width={900} height={620} viewBox="0 0 900 620" style={{ overflow: "visible" }}>
      {/* steps */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={40 - i * 20} y={560 + i * 18} width={820 + i * 40} height={18} fill={i % 2 ? "#3a414c" : "#323943"} />
      ))}
      {/* columns rise in */}
      {[...Array(cols)].map((_, i) => {
        const h = 300 * interpolate(build, [i * 0.08, i * 0.08 + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = 72 + i * 140; // 6 columns span 72-828, centred on the pediment (450)
        return (
          <g key={i}>
            <rect x={x} y={560 - h} width={56} height={h} fill={C.paper} />
            <rect x={x + 10} y={560 - h} width={8} height={h} fill="rgba(0,0,0,.08)" />
            <rect x={x + 32} y={560 - h} width={8} height={h} fill="rgba(0,0,0,.08)" />
            <rect x={x - 8} y={548} width={72} height={12} fill="#cfc9bd" />
          </g>
        );
      })}
      {/* entablature + pediment */}
      <g opacity={build} transform={`translate(0, ${(1 - build) * -30})`}>
        <rect x={60} y={222} width={780} height={38} fill="#cfc9bd" />
        <rect x={60} y={196} width={780} height={26} fill={C.paper} />
        <path d="M50,196 L450,60 L850,196 Z" fill={C.paper} />
        <path d="M110,182 L450,82 L790,182 Z" fill="#d9d3c7" />
        <text x={450} y={250} textAnchor="middle" fontFamily="Archivo" fontWeight={800} fontSize={28} letterSpacing={8} fill={C.ink}>
          {sign.toUpperCase()}
        </text>
      </g>
    </svg>
    <div style={{ width: 860, marginLeft: 20, marginTop: 18, height: 60, background: C.ink, border: `2px solid ${C.slate}`, overflow: "hidden", position: "relative", opacity: build }}>
      <div style={{ position: "absolute", left, top: 10, whiteSpace: seamless ? "pre" : "nowrap", fontFamily: F.mono, fontWeight: 500, fontSize: 30, color: accent }}>
        {text}
      </div>
    </div>
    </div>
  );
};

/** Office tower; floors light up one by one. */
export const Office: React.FC<{ sign: string; floors: number; accent: string }> = ({ sign, floors, accent }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const rise = useProgress(0, 1.0, Easing.out(Easing.cubic));
  const fh = 44;
  const H = floors * fh;
  const W = 340;
  const cols = 5;
  return (
    <svg width={700} height={H + 160} viewBox={`0 0 700 ${H + 160}`} style={{ overflow: "visible" }}>
      <rect x={0} y={H + 120} width={700} height={14} fill="#323943" />
      <g transform={`translate(180, ${(1 - rise) * (H + 120)})`}>
        <rect x={0} y={60} width={W} height={H + 60} fill="#232a33" stroke="#4a525e" strokeWidth={3} />
        <rect x={W - 40} y={60} width={40} height={H + 60} fill="rgba(0,0,0,.18)" />
        {[...Array(floors)].map((_, f) =>
          [...Array(cols)].map((__, c) => {
            const on = t > 0.6 + (floors - f) * 0.09 + ((c * 7 + f * 3) % 5) * 0.05;
            return <rect key={`${f}-${c}`} x={26 + c * 60} y={86 + f * fh} width={44} height={26} fill={on ? accent : "#151a20"} opacity={on ? 0.85 : 1} />;
          }),
        )}
        {/* door */}
        <rect x={W / 2 - 40} y={H + 72} width={80} height={48} fill={C.ink} />
        {/* roof sign */}
        <rect x={20} y={0} width={W - 40} height={52} fill={C.ink} stroke={accent} strokeWidth={3} />
        <text x={W / 2} y={36} textAnchor="middle" fontFamily="Archivo" fontWeight={800} fontSize={26} letterSpacing={3} fill={accent}>
          {sign.toUpperCase()}
        </text>
      </g>
      {/* low neighbours for scale */}
      <rect x={40} y={H + 120 - 150 * rise} width={110} height={150 * rise} fill="#1b2027" />
      <rect x={560} y={H + 120 - 90 * rise} width={120} height={90 * rise} fill="#1b2027" />
    </svg>
  );
};

/** An institution or company as a building: a bank/exchange or an office tower. */
export const Institution: React.FC<InstitutionProps> = ({ kind, name, sub, eyebrow, sign, at = 0.6, ticker = ["RIMM 147.55", "DOW 12,141", "NASDAQ 2,476"], floors = 8, accent = C.amber, seamlessTicker }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const label = usePop(at);
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: kind === "bank" ? 120 : 160, bottom: kind === "bank" ? 110 : 190, transform: `scale(${push})`, transformOrigin: "50% 100%" }}>
        {kind === "bank" ? <Bank sign={sign ?? name} ticker={ticker} accent={accent} seamless={seamlessTicker} /> : <Office sign={sign ?? name} floors={floors} accent={accent} />}
      </div>
      <div style={{ position: "absolute", left: kind === "bank" ? 1100 : 980, top: 420, width: 720, opacity: label, transform: `translateY(${(1 - label) * 24}px)` }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: C.paper }}>{name}</div>
        {sub ? <div style={{ fontFamily: F.body, fontSize: 34, color: C.fog, marginTop: 14 }}>{sub}</div> : null}
      </div>
    </Ground>
  );
};
