import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type PushDiagramProps = {
  /** push: mail travels to the handset by itself. pull: the handset keeps asking, or syncs at a desk. */
  mode?: "push" | "pull";
  from?: string;
  to?: string;
  caption?: string;
  eyebrow?: string;
  accent?: string;
  /** Source icon: a server rack or a radio mast */
  source?: "server" | "mast" | "desktop";
};

const SX = 520, DX = 1400, CY = 520;

/** Server (or mast) on the left, handset on the right; envelopes travel between them. Flicker-free: opacity and translate only. */
export const PushDiagram: React.FC<PushDiagramProps> = ({ mode = "push", from = "Server", to = "Handset", caption, eyebrow, accent = C.amber, source }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const enter = usePop(0.1);
  const cap = useProgress(1.2, 0.6);
  const src = source ?? (mode === "pull" ? "desktop" : "server");
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={SX + 130} x2={DX - 110} y1={CY} y2={CY} stroke={mode === "pull" ? C.fog : accent} strokeWidth={4} strokeDasharray="14 14" opacity={0.6 * enter} />
        </svg>
        <div style={{ position: "absolute", left: SX - 130, top: CY - 170, opacity: enter, transform: `translateY(${(1 - enter) * 20}px)` }}>
          {src === "server" ? <Server accent={accent} /> : src === "mast" ? <Mast accent={accent} /> : <Desktop />}
          <Label>{from}</Label>
        </div>
        <div style={{ position: "absolute", left: DX - 100, top: CY - 190, opacity: enter, transform: `translateY(${(1 - enter) * 20}px)` }}>
          <Handset accent={mode === "push" ? accent : C.fog} ping={mode === "push" ? pings(t) : 0} />
          <Label>{to}</Label>
        </div>
        {mode === "push" ? <PushEnvelopes t={t} accent={accent} /> : <PullArrows t={t} />}
      </div>
      {caption ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: F.head, fontWeight: 800, fontSize: 76, color: mode === "push" ? accent : C.paper, opacity: cap, transform: `translateY(${(1 - cap) * 16}px)` }}>{caption}</div>
      ) : null}
    </Ground>
  );
};

const PERIOD = 2.4;
const pings = (t: number) => {
  const k = ((t - 0.8) % PERIOD + PERIOD) % PERIOD;
  return t < 0.8 ? 0 : interpolate(k, [1.3, 1.5, 2.1], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

const PushEnvelopes: React.FC<{ t: number; accent: string }> = ({ t, accent }) => {
  const items = [0, 1, 2, 3, 4].map((i) => 0.8 + i * PERIOD);
  return (
    <>
      {items.map((s, i) => {
        const p = interpolate(t, [s, s + 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
        const o = interpolate(t, [s, s + 0.2, s + 1.3, s + 1.45], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = SX + 130 + (DX - 110 - (SX + 130)) * p;
        const y = CY - Math.sin(p * Math.PI) * 60;
        return <Envelope key={i} x={x} y={y} o={o} color={accent} />;
      })}
    </>
  );
};

const PullArrows: React.FC<{ t: number }> = ({ t }) => {
  // the handset asks ("?") and mostly gets nothing back
  const k = ((t - 0.6) % 1.8 + 1.8) % 1.8;
  const ask = t < 0.6 ? 0 : interpolate(k, [0, 0.7], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const o = t < 0.6 ? 0 : interpolate(k, [0, 0.15, 0.6, 0.75], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = DX - 110 - (DX - 110 - (SX + 130)) * ask;
  return (
    <div style={{ position: "absolute", left: x - 34, top: CY - 110, width: 68, height: 68, borderRadius: 34, background: C.slate, border: `3px solid ${C.fog}`, color: C.paper, fontFamily: F.head, fontWeight: 800, fontSize: 44, textAlign: "center", lineHeight: "62px", opacity: o }}>?</div>
  );
};

const Envelope: React.FC<{ x: number; y: number; o: number; color: string }> = ({ x, y, o, color }) => (
  <svg width={96} height={66} style={{ position: "absolute", left: x - 48, top: y - 33, opacity: o }}>
    <rect x={3} y={3} width={90} height={60} rx={8} fill={C.paper} stroke={color} strokeWidth={5} />
    <path d="M 6 8 L 48 38 L 90 8" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ marginTop: 22, textAlign: "center", fontFamily: F.mono, fontSize: 28, letterSpacing: 2, color: C.paper, width: 260, marginLeft: -0 }}>{children}</div>
);

const Server: React.FC<{ accent: string }> = ({ accent }) => (
  <svg width={260} height={300} viewBox="0 0 260 300">
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={30} y={20 + i * 90} width={200} height={76} rx={10} fill={C.slate} stroke={C.fog} strokeWidth={3} />
        <circle cx={60} cy={58 + i * 90} r={9} fill={i === 0 ? accent : C.verdigris} />
        <rect x={90} y={52 + i * 90} width={110} height={10} rx={5} fill={C.fog} opacity={0.6} />
      </g>
    ))}
  </svg>
);

const Mast: React.FC<{ accent: string }> = ({ accent }) => (
  <svg width={260} height={300} viewBox="0 0 260 300">
    <path d="M 130 60 L 80 290 M 130 60 L 180 290 M 98 210 L 162 210 M 110 140 L 150 140" stroke={C.fog} strokeWidth={8} fill="none" strokeLinecap="round" />
    <circle cx={130} cy={50} r={14} fill={accent} />
    <path d="M 90 20 A 56 56 0 0 0 90 80 M 170 20 A 56 56 0 0 1 170 80" stroke={accent} strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const Desktop: React.FC = () => (
  <svg width={260} height={300} viewBox="0 0 260 300">
    <rect x={20} y={40} width={220} height={150} rx={12} fill={C.slate} stroke={C.fog} strokeWidth={4} />
    <rect x={38} y={58} width={184} height={114} rx={6} fill={C.ink} />
    <rect x={110} y={190} width={40} height={50} fill={C.fog} />
    <rect x={70} y={240} width={120} height={14} rx={7} fill={C.fog} />
  </svg>
);

const Handset: React.FC<{ accent: string; ping: number }> = ({ accent, ping }) => (
  <svg width={200} height={340} viewBox="0 0 200 340">
    <rect x={30} y={10} width={140} height={320} rx={24} fill={C.slate} stroke={C.fog} strokeWidth={4} />
    <rect x={44} y={34} width={112} height={110} rx={8} fill={C.ink} />
    <circle cx={100} cy={89} r={20 + 16 * ping} fill="none" stroke={accent} strokeWidth={5} opacity={ping} />
    <rect x={80} y={78} width={40} height={24} rx={4} fill={accent} opacity={0.35 + 0.65 * ping} />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        {[0, 1, 2, 3, 4].map((c) => (
          <rect key={c} x={46 + c * 22} y={170 + r * 34} width={16} height={22} rx={5} fill={C.fog} opacity={0.7} />
        ))}
      </g>
    ))}
  </svg>
);
