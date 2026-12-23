import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Eyebrow, Ground, useProgress } from "../components/kit";
import { C, F } from "../theme";

export type PhotoShotProps = {
  /** Path under public/, e.g. "media/blackberry-demo/i01.jpg". Empty until ingested: a placeholder shows instead. */
  src?: string;
  caption: string;
  /** Credit line, e.g. "Pete Souza / White House, public domain" */
  credit?: string;
  eyebrow?: string;
  need?: string;
  /** "full": full-bleed with a slow Ken Burns move. "card": paper-framed print on the ink ground. */
  layout?: "full" | "card";
  /** Ken Burns focus point, 0-100 % */
  focus?: [number, number];
  /** Card layout: print width in px and photo aspect (width / height). Keep small photos small. */
  cardWidth?: number;
  cardAspect?: number;
  /** Card layout: fixed top of the print in px (default: just above centre) */
  cardTop?: number;
  /** Distance of the caption block from the bottom edge, e.g. raised above a timeline rail */
  captionBottom?: number;
};


/** A real photo, full-bleed with a slow push or as a framed print, with caption and credit. */
export const PhotoShot: React.FC<PhotoShotProps> = ({ src, caption, credit, eyebrow, need, layout = "full", focus = [50, 45], cardWidth = 1200, cardAspect = 1200 / 760, cardTop, captionBottom = 70 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enter = useProgress(0, 0.6, Easing.out(Easing.cubic));
  const kb = interpolate(frame, [0, durationInFrames], [1.04, 1.12]);
  const img = src ? (
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})`, transformOrigin: `${focus[0]}% ${focus[1]}%` }} />
  ) : (
    <AbsoluteFill style={{ background: C.slate, alignItems: "center", justifyContent: "center", padding: 60, textAlign: "center" }}>
      <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: C.amber }}>PHOTO NEEDED</div>
      <div style={{ fontFamily: F.body, fontSize: 34, color: C.paper, marginTop: 18, maxWidth: 900 }}>{need ?? caption}</div>
    </AbsoluteFill>
  );

  const cap = (
    <div style={{ position: "absolute", left: 120, bottom: captionBottom, opacity: enter }}>
      {eyebrow ? <Eyebrow color={C.amber} style={{ marginBottom: 12 }}>{eyebrow}</Eyebrow> : null}
      <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 56, color: C.paper }}>{caption}</div>
      {credit ? <div style={{ fontFamily: F.mono, fontSize: 20, color: C.fog, marginTop: 8 }}>Photo: {credit}</div> : null}
    </div>
  );

  if (layout === "card") {
    return (
      <Ground>
        <div style={{ position: "absolute", left: (1920 - cardWidth) / 2, top: cardTop ?? Math.max(60, (1080 - cardWidth / cardAspect) / 2 - 70), width: cardWidth, height: cardWidth / cardAspect, background: C.paper, padding: 16, transform: `rotate(-1.5deg) translateY(${(1 - enter) * 40}px)`, opacity: enter, boxShadow: "0 40px 80px rgba(0,0,0,.6)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>{img}</div>
        </div>
        {cap}
      </Ground>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <AbsoluteFill style={{ opacity: enter }}>{img}</AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(transparent 55%, rgba(18,22,28,.9))" }} />
      {cap}
    </AbsoluteFill>
  );
};

