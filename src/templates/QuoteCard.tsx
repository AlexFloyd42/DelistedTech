import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type QuoteCardProps = {
  /** One or two quote lines, with their own quotation marks */
  quote: string[];
  attribution: string;
  accent?: string;
  /** Seconds each line lands */
  at?: number[];
  /** Optional element beside the card (e.g. an Avatar2D head) */
  side?: React.ReactNode;
  /** Seconds the attribution shows (default: after the last line); set early when the lines land on later beats */
  attrAt?: number;
};

/** A quote on a paper card with a coloured rule and a source line. */
export const QuoteCard: React.FC<QuoteCardProps> = ({ quote, attribution, accent = C.amber, at, side, attrAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const card = usePop(0.15);
  const dur = durationInFrames / fps;
  const times = at ?? quote.map((_, i) => 0.4 + i * Math.max(0.8, (dur - 1.2) / quote.length));
  const attr = useProgress(attrAt ?? times[times.length - 1] + 0.5, 0.5);
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 60, transform: `scale(${push})` }}>
        {side}
        <div style={{ background: C.paper, borderRadius: 18, padding: "64px 80px 56px 90px", maxWidth: 1240, position: "relative", boxShadow: "0 40px 80px rgba(0,0,0,.55)", opacity: card, transform: `translateY(${(1 - card) * 30}px)` }}>
          <div style={{ position: "absolute", left: 0, top: 40, bottom: 40, width: 12, background: accent, borderRadius: 6 }} />
          {quote.map((q, i) => (
            <QLine key={i} text={q} at={times[i]} />
          ))}
          <div style={{ fontFamily: F.mono, fontSize: 28, color: "#5a606a", marginTop: 26, opacity: attr }}>— {attribution}</div>
        </div>
      </div>
    </Ground>
  );
};

const QLine: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const p = useProgress(at, 0.5);
  return (
    <div style={{ fontFamily: F.head, fontWeight: 700, fontSize: 64, lineHeight: 1.18, color: C.ink, margin: "8px 0", opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>{text}</div>
  );
};
