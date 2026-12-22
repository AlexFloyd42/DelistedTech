import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { KeyboardPhone, TouchPhone } from "../components/devices";
import { C, F } from "../theme";

export type HeadlineProps = {
  /** Masthead; defaults to an invented paper so no real title is imitated */
  masthead?: string;
  /** Dateline under the masthead, e.g. "Wednesday, 12 October 2011" */
  dateline?: string;
  /** Small kicker above the headline, e.g. "LEAD STORY" */
  kicker?: string;
  headline: string;
  deck?: string;
  /** Illustration in the picture box */
  picture?: "keyboard" | "touch" | "none";
  /** Dim the picture's screen (an outage) */
  dark?: boolean;
  eyebrow?: string;
  accent?: string;
  /** Seconds (scene-relative) the page has settled by */
  at?: number;
};

const Bars: React.FC<{ n: number; w: number }> = ({ n, w }) => (
  <div>
    {[...Array(n)].map((_, i) => (
      <div key={i} style={{ height: 9, width: i % 6 === 5 ? w * 0.6 : w, background: "#c9c3b7", borderRadius: 3, marginBottom: 10 }} />
    ))}
  </div>
);

/** A newspaper front page that spins in and settles, with masthead, headline, deck and column text. */
export const Headline: React.FC<HeadlineProps> = ({ masthead = "The Daily Ledger", dateline, kicker, headline, deck, picture = "keyboard", dark, eyebrow, accent = C.brick, at = 1.2 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const spin = interpolate(t, [0, at], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const rot = -2 + (1 - spin) * 380;
  const scale = (0.18 + 0.82 * spin) * push;
  const ink = interpolate(t, [at - 0.1, at + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90, opacity: ink }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 960, top: 540, width: 1240, height: 860, marginLeft: -620, marginTop: -430, transform: `rotate(${rot}deg) scale(${scale})`, opacity: Math.min(1, spin * 3), background: C.paper, boxShadow: "0 50px 90px rgba(0,0,0,.6)", padding: "34px 54px", boxSizing: "border-box", color: C.ink }}>
        <div style={{ textAlign: "center", fontFamily: F.head, fontWeight: 900, fontSize: 84, letterSpacing: 1, lineHeight: 1 }}>{masthead}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 20, borderTop: `4px solid ${C.ink}`, borderBottom: `2px solid ${C.ink}`, padding: "8px 0", marginTop: 14 }}>
          <span>{dateline ?? ""}</span>
          <span>FINAL EDITION</span>
        </div>
        {kicker ? <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 24, letterSpacing: 4, color: accent, marginTop: 22 }}>{kicker}</div> : null}
        <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 104, lineHeight: 1.0, marginTop: kicker ? 6 : 24, letterSpacing: -1 }}>{headline}</div>
        {deck ? <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 36, color: "#3a414c", marginTop: 16 }}>{deck}</div> : null}
        <div style={{ display: "flex", gap: 34, marginTop: 30 }}>
          {picture !== "none" ? (
            <div style={{ width: 420, height: 300, background: "#d6d0c4", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
              <div style={{ transform: "rotate(-8deg)", filter: dark ? "brightness(.55)" : undefined }}>{picture === "touch" ? <TouchPhone width={150} /> : <KeyboardPhone width={190} glow={dark ? 0 : 0.6} />}</div>
            </div>
          ) : null}
          <Bars n={11} w={picture !== "none" ? 300 : 340} />
          <Bars n={11} w={picture !== "none" ? 300 : 340} />
          {picture === "none" ? <Bars n={11} w={340} /> : null}
        </div>
      </div>
    </Ground>
  );
};
