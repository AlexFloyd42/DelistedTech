import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground, usePop, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type FilmTitleCardProps = { title: string; year: number; director: string; sub?: string; accent?: string };

/** Drawn film title card (no poster): letterbox bars, spaced title, credit line, award note. */
export const FilmTitleCard: React.FC<FilmTitleCardProps> = ({ title, year, director, sub, accent = C.amber }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const bars = useProgress(0, 0.8);
  const credit = useProgress(0.4 + title.length * 0.06 + 0.3, 0.6);
  const award = usePop(0.4 + title.length * 0.06 + 1.1);
  return (
    <Ground tint="#0b0e12">
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 130 * bars, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130 * bars, background: "#000" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${push})` }}>
        <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 10, color: C.fog, opacity: credit, marginBottom: 20 }}>A FILM BY {director.toUpperCase()}</div>
        <div style={{ display: "flex" }}>
          {title.toUpperCase().split("").map((ch, i) => (
            <Letter key={i} ch={ch} at={0.4 + i * 0.06} />
          ))}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 40, color: accent, marginTop: 18, opacity: credit }}>{year}</div>
        {sub ? (
          <div style={{ marginTop: 60, padding: "14px 30px", border: `3px solid ${accent}`, borderRadius: 999, fontFamily: F.body, fontWeight: 600, fontSize: 34, color: C.paper, opacity: award, transform: `scale(${0.9 + 0.1 * award})` }}>{sub}</div>
        ) : null}
      </div>
    </Ground>
  );
};

const Letter: React.FC<{ ch: string; at: number }> = ({ ch, at }) => {
  const p = useProgress(at, 0.6);
  return <span style={{ fontFamily: F.head, fontWeight: 900, fontSize: 170, letterSpacing: 18, color: C.paper, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, display: "inline-block" }}>{ch}</span>;
};
