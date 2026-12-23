import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type RulingStampProps = {
  /** Issuer at the head of the document, e.g. "Ontario Securities Commission" */
  issuer: string;
  /** Document title, e.g. "Settlement agreement" */
  title?: string;
  date?: string;
  /** The key quoted line, highlighted */
  quote: string;
  /** Stamp text, e.g. "SETTLED" */
  stamp?: string;
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds the quote highlight sweeps */
  quoteAt?: number;
  /** Seconds the stamp lands (once) */
  stampAt?: number;
};

const Lines: React.FC<{ n: number; widths?: number[] }> = ({ n, widths = [100, 96, 98, 88, 94, 70] }) => (
  <div>
    {[...Array(n)].map((_, i) => (
      <div key={i} style={{ height: 10, width: `${widths[i % widths.length]}%`, background: "#cdc7bb", borderRadius: 4, marginBottom: 14 }} />
    ))}
  </div>
);

/** A legal document with its key line highlighted and a rubber stamp landing once. */
export const RulingStamp: React.FC<RulingStampProps> = ({ issuer, title = "Settlement agreement", date, quote, stamp = "SETTLED", caption, sub, eyebrow, accent = C.brick, quoteAt, stampAt }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const doc = interpolate(t, [0, 0.8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const qAt = quoteAt ?? 0.9;
  const sAt = stampAt ?? Math.min(qAt + 2.2, dur - 2);
  const mark = interpolate(t, [qAt, qAt + 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  // stamp: drops from above, lands once, then stays
  const drop = interpolate(t, [sAt - 0.35, sAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const land = interpolate(t, [sAt, sAt + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const stampScale = 1.8 - 0.8 * drop + 0.04 * Math.sin(Math.PI * land);
  const cap = usePop(Math.min(sAt + 0.4, dur - 1.2));
  return (
    <Ground>
      <div style={{ position: "absolute", left: 150, top: 190, width: 860, transform: `translateY(${(1 - doc) * 80}px) rotate(-2.5deg) scale(${push})`, opacity: doc }}>
        <div style={{ background: C.paper, padding: "54px 64px 60px", boxShadow: "0 40px 80px rgba(0,0,0,.55)", borderRadius: 6, position: "relative" }}>
          <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 34, color: C.ink, letterSpacing: 1 }}>{issuer}</div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 22, color: "#5a606a", borderBottom: `3px solid ${C.ink}`, paddingBottom: 12, marginTop: 8, marginBottom: 30 }}>
            <span>{title.toUpperCase()}</span>
            <span>{date ?? ""}</span>
          </div>
          <Lines n={4} />
          <div style={{ position: "relative", margin: "18px 0 26px", padding: "6px 4px" }}>
            <div style={{ position: "absolute", left: -8, top: 0, bottom: 0, width: `calc(${mark * 100}% + 16px)`, background: `${C.amber}88`, borderRadius: 4 }} />
            <div style={{ position: "relative", fontFamily: F.head, fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: C.ink }}>{quote}</div>
          </div>
          <Lines n={5} />
          {/* stamp */}
          <div style={{ position: "absolute", right: 50, bottom: 34, transform: `rotate(-12deg) scale(${stampScale})`, opacity: drop, border: `8px solid ${accent}`, borderRadius: 12, padding: "10px 28px", fontFamily: F.head, fontWeight: 900, fontSize: 72, letterSpacing: 6, color: accent, mixBlendMode: "multiply" }}>
            {stamp}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1110, top: 540, transform: "translateY(-50%)", width: 700 }}>
        {eyebrow ? <Eyebrow color={accent} style={{ marginBottom: 22, opacity: doc }}>{eyebrow}</Eyebrow> : null}
        <div style={{ opacity: cap, transform: `translateY(${(1 - cap) * 24}px)` }}>
        {caption ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 68, lineHeight: 1.05, color: C.paper }}>{caption}</div> : null}
        {sub ? <div style={{ fontFamily: F.body, fontSize: 34, color: C.fog, marginTop: 16 }}>{sub}</div> : null}
        </div>
      </div>
    </Ground>
  );
};
