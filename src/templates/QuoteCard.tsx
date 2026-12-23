import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground, usePop, useProgress } from "../components/kit";
import { Device, IconArt, type DeviceKind, type IconKind } from "../components/things";
import { C, F } from "../theme";
import { AvatarFigure, type Person } from "./Avatar2D";

export type QuoteCardProps = {
  /** One or two quote lines, with their own quotation marks */
  quote: string[];
  attribution: string;
  accent?: string;
  /** Seconds each line lands */
  at?: number[];
  /** Optional element beside the card (legacy layout, no speaker) */
  side?: React.ReactNode;
  /** Seconds the attribution shows (default: after the last line); set early when the lines land on later beats */
  attrAt?: number;
  /** The speaker, drawn as their avatar; the quote becomes their speech bubble */
  speaker?: Person;
  /** A thought (reported, not said on camera): cloud tail instead of a speech tail */
  thought?: boolean;
  /** The thing the quote is about, drawn beside the speaker */
  object?: DeviceKind;
  /** One pictogram per quote line that pops onto the object as that line lands */
  marks?: (IconKind | IconKind[] | null)[];
  /** The book a reported quote comes from: its cover slides in at `bookAt` */
  book?: string;
  bookAt?: number;
  /** Index of the quote line at which hands reach in for the object ("pry it out of my hands") */
  handsAt?: number;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A quote: the speaker's avatar with the words in a speech (or thought) bubble, and optionally the thing it is about. */
export const QuoteCard: React.FC<QuoteCardProps> = (props) => (props.speaker ? <SpeakerQuote {...props} /> : <CardQuote {...props} />);

const SpeakerQuote: React.FC<QuoteCardProps> = ({ quote, attribution, accent = C.amber, at, attrAt, speaker, thought, object, marks = [], handsAt, book, bookAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.04]);
  const times = at ?? quote.map((_, i) => 0.5 + i * Math.max(0.8, (dur - 1.4) / Math.max(1, quote.length)));
  const fig = usePop(0.1);
  const bubble = interpolate(t, [times[0] - 0.1, times[0] + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const attr = useProgress(attrAt ?? 0.5, 0.5);
  const objIn = interpolate(t, [0.2, 1.0], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const hands = handsAt !== undefined && times[handsAt] !== undefined ? interpolate(t, [times[handsAt], times[handsAt] + 1.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const tug = hands > 0.9 ? Math.sin((t - times[handsAt!]) * 2.2) * 14 * Math.min(1, (hands - 0.9) * 10) : 0;
  const bubbleW = object ? 760 : 1120;
  const objX = 1610;
  const objY = 640;
  const objH = 520;
  const spots: [number, number][] = [
    [objX + 150, objY - 230],
    [objX - 210, objY - 40],
    [objX + 160, objY + 150],
  ];
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "30% 60%" }}>
        {/* the speaker */}
        <div style={{ position: "absolute", left: 120, top: 330, width: 520, display: "flex", flexDirection: "column", alignItems: "center", opacity: fig, transform: `translateY(${(1 - fig) * 50}px)` }}>
          <AvatarFigure p={speaker!} size={440} />
          <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 46, color: C.paper, marginTop: 6, textAlign: "center" }}>{speaker!.name}</div>
          <div style={{ fontFamily: F.mono, fontSize: 22, color: C.fog, marginTop: 6, opacity: attr, textAlign: "center", lineHeight: 1.3 }}>{attribution}</div>
        </div>
        {/* the bubble */}
        <div style={{ position: "absolute", left: 600, top: 150, width: bubbleW, transform: `scale(${bubble})`, transformOrigin: "0% 100%", opacity: Math.min(1, bubble * 2) }}>
          <div style={{ background: C.paper, borderRadius: thought ? 60 : 30, padding: "40px 54px", boxShadow: "0 30px 60px rgba(0,0,0,.5)", position: "relative", borderLeft: `12px solid ${accent}` }}>
            {quote.map((q, i) => (
              <QLine key={i} text={q} at={times[i]} first={i === 0} size={object ? 54 : 62} />
            ))}
          </div>
          {thought ? (
            <>
              <div style={{ position: "absolute", left: 30, bottom: -46, width: 40, height: 40, borderRadius: 20, background: C.paper }} />
              <div style={{ position: "absolute", left: 4, bottom: -84, width: 24, height: 24, borderRadius: 12, background: C.paper }} />
            </>
          ) : (
            <div style={{ position: "absolute", left: 40, bottom: -40, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `44px solid ${C.paper}`, transform: "skewX(30deg)" }} />
          )}
        </div>
        {/* the object */}
        {object ? (
          <div style={{ position: "absolute", left: objX, top: objY, transform: `translate(-50%, -50%) translateX(${tug}px) translateY(${(1 - objIn) * 120}px) rotate(${-5 + tug * 0.3}deg)`, opacity: objIn, filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
            <Device kind={object} height={objH} t={t} />
          </div>
        ) : null}
        {object && hands > 0 ? (
          <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <Hand x={objX + 140 + (1 - hands) * 500 + tug} y={objY - 60} flip />
            <Hand x={objX + 120 + (1 - hands) * 600 + tug} y={objY + 160} flip />
          </svg>
        ) : null}
        {book ? <Book title={book} p={interpolate(t, [bookAt ?? 0.6, (bookAt ?? 0.6) + 0.7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })} /> : null}
        {object
          ? marks
              .flatMap((m, i) => (m ? (Array.isArray(m) ? m : [m]).map((k, j) => ({ m: k, i, j })) : []))
              .map(({ m, i, j }, n) => {
              if (times[i] === undefined) return null;
              const p = interpolate(t, [times[i] + 0.2 + j * 0.35, times[i] + 0.6 + j * 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
              const [x, y] = spots[n % spots.length];
              return (
                <div key={n} style={{ position: "absolute", left: x - 75, top: y - 75, width: 150, height: 150, borderRadius: 75, background: C.slate, border: `6px solid ${C.brick}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}>
                  <svg width={96} height={96} viewBox="0 0 100 100">
                    <IconArt kind={m} />
                  </svg>
                </div>
              );
            })
          : null}
      </div>
    </Ground>
  );
};

/** A book cover sliding in: where a reported quote comes from */
const Book: React.FC<{ title: string; p: number }> = ({ title, p }) => (
  <div style={{ position: "absolute", left: 820, top: 520, width: 250, height: 340, opacity: p, transform: `translateY(${(1 - p) * 120}px) rotate(${-6 + 4 * p}deg)`, background: "#2f3742", borderRadius: "6px 14px 14px 6px", borderLeft: `18px solid ${C.brick}`, boxShadow: "0 30px 50px rgba(0,0,0,.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 22, boxSizing: "border-box" }}>
    <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: C.paper, textAlign: "center" }}>{title}</div>
  </div>
);

/** A flat sleeve and hand reaching in from one side */
const Hand: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip }) => (
  <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`}>
    <rect x={-1000} y={-48} width={940} height={96} rx={20} fill="#2f3742" />
    <rect x={-90} y={-52} width={34} height={104} rx={8} fill={C.paper} />
    <path d="M-60,-46 C-20,-58 30,-50 44,-30 C56,-14 40,-4 20,-8 L30,10 C34,28 10,46 -20,46 L-60,46 Z" fill="#d9a77c" />
    <path d="M-10,-40 L40,-36 M-6,-18 L44,-14" stroke="#b98760" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const QLine: React.FC<{ text: string; at: number; first: boolean; size: number }> = ({ text, at, first, size }) => {
  const p = useProgress(at, 0.5);
  return (
    <div style={{ maxHeight: first ? undefined : 260 * p, overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
      <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: C.ink, paddingTop: first ? 0 : 14 }}>{text}</div>
    </div>
  );
};

/** Legacy layout: the quote on a paper card, optional element beside it */
const CardQuote: React.FC<QuoteCardProps> = ({ quote, attribution, accent = C.amber, at, side, attrAt }) => {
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
            <QLine key={i} text={q} at={times[i]} first={false} size={64} />
          ))}
          <div style={{ fontFamily: F.mono, fontSize: 28, color: "#5a606a", marginTop: 26, opacity: attr }}>— {attribution}</div>
        </div>
      </div>
    </Ground>
  );
};
